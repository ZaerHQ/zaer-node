import type {
  Device, LiveEnvironment, LiveInstallStatus, LiveIssue, LiveIssueStatus, LiveOverview, LiveSite, LiveSiteMade, NewLiveSite, RealVisitors, Severity,
} from "./generated/models.ts";
import type { CallOptions, Http } from "./http.ts";
import { idOf, runRoute, siteRoute } from "./routes.ts";

/** Which visits: the last 28 days when no day is given. */
export interface LiveOptions extends CallOptions {
  /** The first day, as `2026-12-01`. */
  from?: string;
  /** The last day, as `2026-12-19`. */
  to?: string;
  device?: Device;
  environment?: LiveEnvironment;
}

export interface ListLiveIssuesOptions extends LiveOptions {
  status?: LiveIssueStatus;
  severity?: Severity;
}

/** Zaer Live: real visitors on your own site. `"example"` as the site reads the free example. */
export class Live {
  readonly #http: Http;

  constructor(http: Http) {
    this.#http = http;
  }

  listSites(options?: CallOptions): AsyncGenerator<LiveSite, void, undefined> {
    return this.#http.list("/v1/live/sites", {}, options);
  }

  async getSite(siteId: string, options?: CallOptions): Promise<LiveSite> {
    return this.#http.get(siteRoute(siteId), {}, options);
  }

  /** A site now and over the days asked for. */
  async getOverview(siteId: string, { from, to, device, environment, ...options }: LiveOptions = {}): Promise<LiveOverview> {
    return this.#http.get(siteRoute(siteId, "/overview"), { from, to, device, environment }, options);
  }

  /** What real visitors ran into. */
  listIssues(siteId: string, { status, severity, from, to, device, environment, ...options }: ListLiveIssuesOptions = {}): AsyncGenerator<LiveIssue, void, undefined> {
    return this.#http.list(siteRoute(siteId, "/issues"), { status, severity, from, to, device, environment }, options);
  }

  async getIssue(siteId: string, issueId: string, options?: CallOptions): Promise<LiveIssue> {
    return this.#http.get(siteRoute(siteId, `/issues/${idOf(issueId)}`), {}, options);
  }

  /** Adds a site. The answer holds how to put Zaer Live on it. */
  async connect(site: NewLiveSite, options?: CallOptions): Promise<LiveSiteMade> {
    return this.#http.send("POST", "/v1/live/sites", { ...options, body: site, idempotent: true });
  }

  async getInstallStatus(siteId: string, options?: CallOptions): Promise<LiveInstallStatus> {
    return this.#http.get(siteRoute(siteId, "/install-status"), {}, options);
  }

  async markFixed(siteId: string, issueId: string, options?: CallOptions): Promise<LiveIssue> {
    return this.#http.send("POST", siteRoute(siteId, `/issues/${idOf(issueId)}/fixed`), options);
  }

  /** Takes a "fixed" mark back. */
  async unmarkFixed(siteId: string, issueId: string, options?: CallOptions): Promise<LiveIssue> {
    return this.#http.send("DELETE", siteRoute(siteId, `/issues/${idOf(issueId)}/fixed`), options);
  }

  /** Did real visitors hit a run's issue? A match is a best guess: open both to be sure. */
  async checkRunIssue(runId: string, issueId: string, siteId: string, options?: CallOptions): Promise<RealVisitors> {
    return this.#http.send("POST", runRoute(runId, `/issues/${idOf(issueId)}/real-visitors`), { ...options, body: { site_id: siteId } });
  }
}
