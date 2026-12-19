import { randomUUID } from "node:crypto";
import { ZaerConnectionError, ZaerError } from "./errors.ts";
import { BY_CODE } from "./generated/codes.ts";
import { VERSION } from "./version.ts";

/** How a `Zaer` makes its calls. */
export interface ZaerOptions {
  /** A key from zaer.ai (Account, Connections, Keys); left out, `ZAER_API_KEY`. */
  apiKey?: string | undefined;
  /** The API's address. */
  baseUrl?: string | undefined;
  /** How long one try may take: 65 when left out. A held read is 50 seconds at most, so keep it above that. */
  timeoutSeconds?: number | undefined;
  /**
   * How many times a dropped connection, a 429 or a 502, 503 or 504 is tried again: 2 when left out. A retry sends the
   * same `Idempotency-Key`, so nothing is made or charged twice.
   */
  retries?: number | undefined;
  /** Your own `fetch` (a proxy, a test). */
  fetch?: typeof fetch | undefined;
}

/** What every call takes last. */
export interface CallOptions {
  /** Stops the call. */
  signal?: AbortSignal | undefined;
}

export type Query = Record<string, string | number | readonly string[] | null | undefined>;

interface Call extends CallOptions {
  query?: Query;
  body?: object;
  /** Sends an `Idempotency-Key`, so a repeat gives the first try's result. */
  idempotent?: boolean;
}

interface PageOf<T> {
  items: T[];
  next_cursor: string | null;
}

const RETRY_AFTER_MOST_S = 60;
const WORTH_ANOTHER_TRY = new Set([429, 502, 503, 504]);

/** The calls themselves: addresses, retries, and how an answer becomes data or an error. */
export class Http {
  readonly #key: string;
  readonly #base: string;
  readonly #timeoutMs: number;
  readonly #retries: number;
  readonly #fetch: typeof fetch;

  constructor(options: ZaerOptions) {
    const key = options.apiKey?.trim() || process.env["ZAER_API_KEY"]?.trim();
    if (!key) throw new TypeError("Pass apiKey, or set ZAER_API_KEY: a key from zaer.ai, Account, Connections, Keys.");
    // `fetch` would print the whole key in its own error.
    if (!/^[\x21-\x7e]+$/.test(key)) throw new TypeError("This isn't a key: it holds a space or a letter no key has.");
    this.#key = key;
    this.#base = new URL(options.baseUrl ?? "https://api.zaer.ai").href.replace(/\/+$/, "");
    this.#timeoutMs = (options.timeoutSeconds ?? 65) * 1000;
    this.#retries = Math.max(0, options.retries ?? 2);
    this.#fetch = options.fetch ?? fetch;
  }

  get<T>(path: string, query: Query = {}, options: CallOptions = {}): Promise<T> {
    return this.send<T>("GET", path, { ...options, query });
  }

  /** A list that reads its next page as you go. */
  async *list<T>(path: string, query: Query = {}, options: CallOptions = {}): AsyncGenerator<T, void, undefined> {
    let cursor: string | null = null;
    do {
      const page: PageOf<T> = await this.get(path, { ...query, cursor }, options);
      yield* page.items;
      cursor = page.next_cursor;
    } while (cursor);
  }

  async send<T>(method: string, path: string, { query, body, idempotent, signal }: Call = {}): Promise<T> {
    const address = this.#base + path + textOf(query);
    const headers: Record<string, string> = {
      Accept: "application/json",
      Authorization: `Bearer ${this.#key}`,
      "User-Agent": `zaer-node/${VERSION}`,
    };
    // Made once for all the tries: the API answers a repeat with the first try's result.
    if (idempotent) headers["Idempotency-Key"] = randomUUID();
    if (body) headers["Content-Type"] = "application/json";
    const json = body ? JSON.stringify(body) : null;

    for (let attempt = 0; ; attempt++) {
      const last = attempt >= this.#retries;
      let pause = 500 * 2 ** attempt;
      let answer: { response: Response; text: string } | undefined;
      try {
        const response = await this.#fetch(address, { method, headers, body: json, signal: this.#limit(signal) });
        answer = { response, text: await response.text() };
      } catch (error) {
        // A try that ran out of time is a dropped one; a caller who stopped the call isn't.
        signal?.throwIfAborted();
        if (last) throw new ZaerConnectionError(error);
      }

      if (answer) {
        const { response, text } = answer;
        if (response.ok) return (text ? JSON.parse(text) : undefined) as T;
        if (last || !WORTH_ANOTHER_TRY.has(response.status)) throw refusal(response, text);
        pause = retryAfterMs(response) ?? pause;
      }
      await sleep(pause, signal);
    }
  }

  /** One PUT of a file to a link of its own. The key is never sent there. */
  async putFile(address: string, headers: Record<string, string>, file: Uint8Array | Blob, { signal }: CallOptions = {}): Promise<void> {
    let response: Response;
    try {
      response = await this.#fetch(address, { method: "PUT", headers, body: file as Blob, signal: this.#limit(signal) });
    } catch (error) {
      signal?.throwIfAborted();
      throw new ZaerConnectionError(error);
    }
    await response.body?.cancel();
    if (!response.ok) throw new Error(`The picture's link refused it: ${response.status}.`);
  }

  #limit(signal: AbortSignal | undefined): AbortSignal {
    const limit = AbortSignal.timeout(this.#timeoutMs);
    return signal ? AbortSignal.any([signal, limit]) : limit;
  }
}

// A value left out is not sent, and a list repeats its name.
function textOf(query: Query = {}): string {
  const pairs = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    for (const one of Array.isArray(value) ? value : [value]) {
      if (one !== null && one !== undefined && one !== "") pairs.append(name, String(one));
    }
  }
  return pairs.size ? `?${pairs}` : "";
}

function sleep(ms: number, signal: AbortSignal | undefined): Promise<void> {
  return new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", stop);
      resolve();
    }, ms);
    if (signal?.aborted) stop();
    else signal?.addEventListener("abort", stop, { once: true });
  });
}

// `Retry-After` holds seconds or a date.
function retryAfterMs(response: Response): number | undefined {
  const given = response.headers.get("retry-after");
  if (!given) return undefined;
  const seconds = /^\d+$/.test(given) ? Number(given) : (Date.parse(given) - Date.now()) / 1000;
  return Number.isNaN(seconds) ? undefined : Math.min(Math.max(seconds, 0), RETRY_AFTER_MOST_S) * 1000;
}

function refusal(response: Response, text: string): ZaerError {
  const body = objectOf(text);
  const word = (name: string) => (typeof body[name] === "string" ? body[name] : undefined);
  const code = word("code") ?? (response.status === 404 ? "not_found" : "server_error");
  const problem = {
    status: response.status,
    code,
    detail: word("detail") ?? response.statusText,
    requestId: word("request_id") ?? null,
    body,
  };
  const Refused = Object.hasOwn(BY_CODE, code) ? BY_CODE[code] : undefined;
  return new (Refused ?? ZaerError)(problem);
}

// A proxy in the way may answer with a page instead of JSON.
function objectOf(text: string): Record<string, unknown> {
  try {
    const body: unknown = JSON.parse(text);
    return typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
