import { Account } from "./account.ts";
import { Http, type ZaerOptions } from "./http.ts";
import { Live } from "./live.ts";
import { Pictures } from "./pictures.ts";
import { Report } from "./report.ts";
import { Runs } from "./runs.ts";

/**
 * Zaer's API: test a website with Zaer-simulated visitors and read the report. One client is enough for a whole app.
 *
 * ```ts
 * const zaer = new Zaer(); // reads ZAER_API_KEY
 * const run = await zaer.runs.get("example"); // the free example
 * console.log(run.score?.text); // 65 · 63 to 66 · Needs work
 * ```
 */
export class Zaer {
  /** Who the key is, the prices, the limits and the team's products. */
  readonly account: Account;
  /** Drafts and runs. */
  readonly runs: Runs;
  /** What a run found. */
  readonly report: Report;
  /** Zaer Live: real visitors on your own site. */
  readonly live: Live;
  /** Checks of one picture or a design. */
  readonly pictures: Pictures;

  constructor(options: ZaerOptions = {}) {
    const http = new Http(options);
    this.account = new Account(http);
    this.runs = new Runs(http);
    this.report = new Report(http);
    this.live = new Live(http);
    this.pictures = new Pictures(http);
  }
}
