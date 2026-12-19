/** A refused answer, as the API sent it. */
export interface Problem {
  status: number;
  code: string;
  detail: string;
  requestId: string | null;
  body: Record<string, unknown>;
}

/**
 * An answer the API refused. Every problem code has its own class (`BalanceShortError`, `CapReachedError`, ...); a code
 * added later comes as this one.
 */
export class ZaerError extends Error {
  override name = "ZaerError";
  /** The HTTP status. */
  readonly status: number;
  /** The problem's code, as in https://zaer.ai/developers/errors. */
  readonly code: string;
  /** One sentence about this time. */
  readonly detail: string;
  /** Quote it to Support. */
  readonly requestId: string | null;
  readonly #body: Record<string, unknown>;

  constructor(problem: Problem) {
    super(`${problem.status} ${problem.code}: ${problem.detail}`);
    this.status = problem.status;
    this.code = problem.code;
    this.detail = problem.detail;
    this.requestId = problem.requestId;
    this.#body = problem.body;
  }

  /** One of the problem's own fields; undefined when the answer has none. */
  protected field<T>(name: string): T | undefined {
    return (this.#body[name] as T | null | undefined) ?? undefined;
  }
}

/** Zaer couldn't be reached, after the retries. */
export class ZaerConnectionError extends Error {
  override name = "ZaerConnectionError";

  constructor(cause: unknown) {
    super(`Zaer couldn't be reached: ${reasonOf(cause)}.`, { cause });
  }
}

// `fetch` says only "fetch failed"; the reason is one level down.
function reasonOf(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const { cause } = error;
  if (cause instanceof Error) return (cause as NodeJS.ErrnoException).code ?? cause.message;
  return error.name;
}
