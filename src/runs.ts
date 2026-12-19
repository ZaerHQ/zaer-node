import type { ChangeRunBody, Detail, Goals, NewRunBody, PictureLevel, Run, RunStatus, VisitorSetupBody } from "./generated/models.ts";
import type { CallOptions, Http } from "./http.ts";
import { runRoute } from "./routes.ts";

/** A run to make. `visitors` is how many (10 when left out), or who they are. */
export interface NewRun extends Omit<NewRunBody, "visitors"> {
  visitors?: number | VisitorSetupBody;
}

/** The price you agreed to. */
export interface StartOptions extends CallOptions {
  /** In cents. A higher price throws `PriceChangedError` and spends nothing. */
  maxPriceCents: number;
}

export interface WaitOptions extends CallOptions {
  /** When to stop waiting: an hour when left out. */
  timeoutSeconds?: number;
}

export interface GetRunOptions extends CallOptions {
  /** Holds the answer until something changes, 50 seconds at most. */
  waitSeconds?: number;
  /** `"detailed"` adds more fields. */
  detail?: Detail;
  /** Which picture links come with it. */
  pictures?: PictureLevel;
}

export interface ListRunsOptions extends CallOptions {
  status?: RunStatus;
  /** Part of the site, address or goal. */
  search?: string;
  /** One site's runs. */
  site?: string;
}

const WAIT_MOST_S = 50;
const ENDED = new Set<string>(["done", "stopped", "failed", "refused", "cancelled", "expired"]);

/** Drafts and runs. */
export class Runs {
  readonly #http: Http;

  constructor(http: Http) {
    this.#http = http;
  }

  /** A draft run with its price. Free: nothing starts and nothing is spent. */
  async create(run: NewRun, options?: CallOptions): Promise<Run> {
    const visitors = typeof run.visitors === "number" ? { count: run.visitors } : run.visitors;
    return this.#http.send("POST", "/v1/runs", { ...options, body: { ...run, visitors }, idempotent: true });
  }

  /** A run, or `"example"` for the free example. */
  async get(runId: string, { waitSeconds, detail, pictures, ...options }: GetRunOptions = {}): Promise<Run> {
    const wait = waitSeconds && waitSeconds > 0 ? Math.min(Math.ceil(waitSeconds), WAIT_MOST_S) : undefined;
    return this.#http.get(runRoute(runId), { wait, detail, pictures }, options);
  }

  /** Your runs, the newest first. It reads the next page as you go. */
  list({ status, search, site, ...options }: ListRunsOptions = {}): AsyncGenerator<Run, void, undefined> {
    return this.#http.list("/v1/runs", { status, q: search, site }, options);
  }

  /** Changes a draft: only the fields you set. Never its address. */
  async change(runId: string, change: ChangeRunBody, options?: CallOptions): Promise<Run> {
    return this.#http.send("PATCH", runRoute(runId), { ...options, body: change });
  }

  /** Suggested goals for a draft (once per draft; asking again gives the same). */
  async suggestGoals(runId: string, options?: CallOptions): Promise<Goals> {
    return this.#http.send("POST", runRoute(runId, "/goals"), options);
  }

  /** Starts a draft: this spends money, `maxPriceCents` at most. */
  async start(runId: string, { maxPriceCents, ...options }: StartOptions): Promise<Run> {
    return this.#http.send("POST", runRoute(runId, "/start"), { ...options, body: { max_price_cents: maxPriceCents } });
  }

  /** Stops a run (visitors that did not run are paid back) or cancels a draft. */
  async stop(runId: string, options?: CallOptions): Promise<Run> {
    return this.#http.send("POST", runRoute(runId, "/stop"), options);
  }

  /** A new draft of a run, after a fix. */
  async again(runId: string, options?: CallOptions): Promise<Run> {
    return this.#http.send("POST", runRoute(runId, "/again"), { ...options, idempotent: true });
  }

  /**
   * Reads the run, 50 seconds at a time, until it ends. After `timeoutSeconds` it gives the run as it is: look at its
   * `state`.
   */
  async wait(runId: string, { timeoutSeconds = 3600, ...options }: WaitOptions = {}): Promise<Run> {
    const until = performance.now() + timeoutSeconds * 1000;
    let run = await this.get(runId, options);
    while (!ENDED.has(run.state) && performance.now() < until) {
      run = await this.get(runId, { ...options, waitSeconds: (until - performance.now()) / 1000 });
    }
    return run;
  }

  /**
   * Makes a draft, starts it at `maxPriceCents` (throws `PriceChangedError` when the price is higher, spending nothing)
   * and waits until it ends.
   */
  async createAndWait(run: NewRun, { maxPriceCents, timeoutSeconds, signal }: StartOptions & WaitOptions): Promise<Run> {
    const draft = await this.create(run, { signal });
    await this.start(draft.id, { maxPriceCents, signal });
    return this.wait(draft.id, { timeoutSeconds, signal });
  }
}
