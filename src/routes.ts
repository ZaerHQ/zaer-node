/** `"example"` as a run or a site reads the free example's own addresses. */
export const EXAMPLE = "example";

/** An id as part of an address: never empty, and never a way to another route. */
export function idOf(id: string): string {
  if (typeof id !== "string" || !id.trim() || id === "." || id === "..") throw new TypeError("An id is needed.");
  return encodeURIComponent(id);
}

export function runRoute(runId: string, rest = ""): string {
  return runId === EXAMPLE ? `/v1/example${rest}` : `/v1/runs/${idOf(runId)}${rest}`;
}

export function siteRoute(siteId: string, rest = ""): string {
  return siteId === EXAMPLE ? `/v1/example/live${rest}` : `/v1/live/sites/${idOf(siteId)}${rest}`;
}
