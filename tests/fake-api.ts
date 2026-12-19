import { readFileSync } from "node:fs";
import { Zaer, type ZaerOptions } from "../src/index.ts";

type Json = Record<string, any>;

export interface Sent {
  method: string;
  url: URL;
  headers: Headers;
  body: string | undefined;
}

/** An answer saved from the API. */
export const data = (name: string): Json => JSON.parse(readFileSync(new URL(`data/${name}.json`, import.meta.url), "utf8"));

export const answer = (status: number, body: Json): Response => Response.json(body, { status });

export function refuse(status: number, code: string, more: Json = {}, headers: Record<string, string> = {}): Response {
  const type = `https://zaer.ai/developers/errors#${code}`;
  return Response.json({ ...more, type, title: code, status, code, detail: `${code} detail`, request_id: "req_test" }, { status, headers });
}

/**
 * A fake API: the free example's answers (saved from the API), drafts, starts and pages. It counts what a real one
 * would: drafts made per Idempotency-Key, charges per run, calls per address.
 */
export class FakeApi {
  readonly runs = new Map<string, Json>();
  readonly charges = new Map<string, number>();
  readonly sent: Sent[] = [];
  readonly #keys = new Map<string, string>();
  #readsUntilDone = 2;
  dropNextStart = false;
  dropNextCreate = false;
  balanceCents = 100_000;
  /** Answers before anything else, when it gives one. */
  first: ((sent: Sent, signal: AbortSignal) => Response | Promise<Response> | undefined) | undefined;

  get calls(): string[] {
    return this.sent.map(({ method, url }) => `${method} ${url.pathname}`);
  }

  client(options: ZaerOptions = {}): Zaer {
    return new Zaer({ apiKey: "zaer_key_test", baseUrl: "https://api.test", fetch: this.fetch, ...options });
  }

  readonly fetch = async (input: string | URL | Request, init: RequestInit = {}): Promise<Response> => {
    const sent: Sent = { method: init.method ?? "GET", url: new URL(String(input)), headers: new Headers(init.headers), body: init.body as string | undefined };
    this.sent.push(sent);
    const first = this.first?.(sent, init.signal as AbortSignal);
    if (first) return first;
    const path = sent.url.pathname;
    if (path === "/v1/example") return answer(200, data("example_run"));
    if (path === "/v1/example/issues") return this.#issues(sent);
    if (path === "/v1/runs") return sent.method === "POST" ? this.#create(sent) : this.#listed(sent);
    const id = path.split("/")[3] ?? "";
    const run = this.runs.get(id);
    if (!run) return refuse(404, "not_found");
    return path.endsWith("/start") ? this.#start(id, run, sent) : this.#read(id, run);
  };

  #issues({ url }: Sent): Response {
    const wanted = url.searchParams.get("severity");
    const items = data("example_issues")["items"].filter((one: Json) => !wanted || one["severity"] === wanted);
    return answer(200, { items, next_cursor: null });
  }

  // Three runs, two a page.
  #listed({ url }: Sent): Response {
    const start = Number(url.searchParams.get("cursor") ?? 0);
    const items = [0, 1, 2].slice(start, start + 2).map((at) => ({ ...data("example_run"), id: `run_${at}` }));
    return answer(200, { items, next_cursor: start + 2 < 3 ? String(start + 2) : null });
  }

  #create({ headers, body }: Sent): Response {
    const key = headers.get("idempotency-key") ?? "";
    const made = this.#keys.get(key);
    if (made) return answer(201, this.runs.get(made) ?? {});
    const { address, goal } = JSON.parse(body ?? "{}");
    const id = `run_${String(this.runs.size).padStart(32, "0")}`;
    const run = { ...data("draft_run"), id, address, goal };
    this.runs.set(id, run);
    this.#keys.set(key, id);
    if (this.dropNextCreate) {
      this.dropNextCreate = false;
      throw new TypeError("fetch failed"); // dropped after the draft was made
    }
    return answer(201, run);
  }

  #start(id: string, run: Json, { body }: Sent): Response {
    const price = run["draft"].price.price_cents;
    if (run["state"] !== "draft") return answer(202, run); // a draft starts once
    if (JSON.parse(body ?? "{}").max_price_cents < price) return refuse(409, "price_changed", { price_cents: price, currency: "USD" });
    if (this.balanceCents < price) return refuse(402, "balance_short", { to_pay_cents: price - this.balanceCents, currency: "USD" });
    this.charges.set(id, (this.charges.get(id) ?? 0) + 1);
    Object.assign(run, { state: "running", status: "running" });
    if (this.dropNextStart) {
      this.dropNextStart = false;
      throw new TypeError("fetch failed"); // dropped after the start went through
    }
    return answer(202, run);
  }

  #read(id: string, run: Json): Response {
    if (run["state"] === "running" && --this.#readsUntilDone <= 0) this.runs.set(id, { ...data("example_run"), id });
    return answer(200, this.runs.get(id) ?? run);
  }
}
