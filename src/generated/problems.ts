// Written by tools/generate.mjs from the pinned schema: change that, then run it.
import { ZaerError } from "../errors.ts";
import type { CantStart, CapOwner, DraftLimit, FieldProblem, Permission } from "./models.ts";

/** 400 `bad_request`: not JSON, a bad cursor. */
export class BadRequestError extends ZaerError {
  override name = "BadRequestError";
}

/** 401 `unauthenticated`: no key or token, or one that is unknown, off or ended. */
export class UnauthenticatedError extends ZaerError {
  override name = "UnauthenticatedError";
}

/** 401 `token_expired`: an app's access token past its hour: refresh it. */
export class TokenExpiredError extends ZaerError {
  override name = "TokenExpiredError";
}

/** 403 `permission_missing`: the key or connection lacks the permission. */
export class PermissionMissingError extends ZaerError {
  override name = "PermissionMissingError";
  readonly needed = this.field<Permission>("needed");
}

/** 403 `not_allowed`: the person's team role can't (a viewer starting a run). */
export class NotAllowedError extends ZaerError {
  override name = "NotAllowedError";
}

/** 403 `wrong_door`: a token made for the MCP used on the API. */
export class WrongDoorError extends ZaerError {
  override name = "WrongDoorError";
}

/** 403 `browser_not_allowed`: a key, or a token of an app not marked for browser frames, with an `Origin`. */
export class BrowserNotAllowedError extends ZaerError {
  override name = "BrowserNotAllowedError";
}

/** 404 `not_found`: no such thing, another team's, or a part that is switched off. */
export class NotFoundError extends ZaerError {
  override name = "NotFoundError";
}

/** 402 `cap_reached`: the monthly cap would be passed. */
export class CapReachedError extends ZaerError {
  override name = "CapReachedError";
  readonly cap_cents = this.field<number>("cap_cents");
  readonly spent_cents = this.field<number>("spent_cents");
  readonly left_cents = this.field<number>("left_cents");
  readonly currency = this.field<string>("currency");
  readonly whose = this.field<CapOwner>("whose");
}

/** 422 `form_error`: a wrong field. */
export class FormError extends ZaerError {
  override name = "FormError";
  readonly errors = this.field<FieldProblem[]>("errors");
}

/** 429 `too_many_calls`: a limit of `GET /v1/limits`. `Retry-After` says when. */
export class TooManyCallsError extends ZaerError {
  override name = "TooManyCallsError";
  readonly retry_after_s = this.field<number>("retry_after_s");
}

/** 503 `outside_spending_paused`: Zaer paused spending by keys and apps for a short while. Nothing was spent. */
export class OutsideSpendingPausedError extends ZaerError {
  override name = "OutsideSpendingPausedError";
}

/** server error */
export class ServerError extends ZaerError {
  override name = "ServerError";
}

/** 503 `engine_unavailable`: Zaer's test engine isn't answering. Nothing was spent: try again shortly. */
export class EngineUnavailableError extends ZaerError {
  override name = "EngineUnavailableError";
}

/** 409 `not_reviewed`: the run has no report yet. */
export class NotReviewedError extends ZaerError {
  override name = "NotReviewedError";
}

/** 409 `no_status_here`: a visitors' issue no expert finding joins has no status to set. */
export class NoStatusHereError extends ZaerError {
  override name = "NoStatusHereError";
}

/** 422 `not_comparable`: the runs are of different sites. */
export class NotComparableError extends ZaerError {
  override name = "NotComparableError";
}

/** 402 `pro_needed`: a Zaer Live part that is Pro, on a Free site. `feature` names the Pro part. */
export class ProNeededError extends ZaerError {
  override name = "ProNeededError";
  readonly feature = this.field<string>("feature");
}

/** 403 `product_not_listed`: a full run on a product that isn't on the team's list. Its owner adds it on zaer.ai. */
export class ProductNotListedError extends ZaerError {
  override name = "ProductNotListedError";
  readonly add_product_url = this.field<string>("add_product_url");
}

/** 403 `goal_refused`: Zaer won't run this goal. */
export class GoalRefusedError extends ZaerError {
  override name = "GoalRefusedError";
}

/** 403 `site_private`: the address is private or local. */
export class SitePrivateError extends ZaerError {
  override name = "SitePrivateError";
}

/** 403 `site_unreachable`: Zaer can't open the site. */
export class SiteUnreachableError extends ZaerError {
  override name = "SiteUnreachableError";
}

/** 403 `site_not_allowed`: Zaer doesn't test this kind of site. */
export class SiteNotAllowedError extends ZaerError {
  override name = "SiteNotAllowedError";
}

/** 403 `site_adults_only`: the site is for adults; children and teens can't visit it. */
export class SiteAdultsOnlyError extends ZaerError {
  override name = "SiteAdultsOnlyError";
}

/** 403 `words_refused`: words Zaer won't take, in the field `field` names when it names one. */
export class WordsRefusedError extends ZaerError {
  override name = "WordsRefusedError";
}

/** 403 `picture_refused`: a picture or design Zaer won't check. */
export class PictureRefusedError extends ZaerError {
  override name = "PictureRefusedError";
}

/** 402 `balance_short`: add to the balance on zaer.ai, or try /v1/example for free. Nothing was spent. */
export class BalanceShortError extends ZaerError {
  override name = "BalanceShortError";
  readonly to_pay_cents = this.field<number>("to_pay_cents");
  readonly currency = this.field<string>("currency");
  readonly example_url = this.field<string>("example_url");
}

/** 409 `price_changed`: `max_price_cents` is under the price now. Nothing was spent. */
export class PriceChangedError extends ZaerError {
  override name = "PriceChangedError";
  readonly price_cents = this.field<number>("price_cents");
  readonly currency = this.field<string>("currency");
}

/** 409 `person_must_start`: a person presses Start on the draft's page on zaer.ai. Nothing was spent. */
export class PersonMustStartError extends ZaerError {
  override name = "PersonMustStartError";
  readonly draft_url = this.field<string>("draft_url");
}

/** 409 `not_a_draft`: it isn't an open draft (it started, or was cancelled). */
export class NotADraftError extends ZaerError {
  override name = "NotADraftError";
}

/** 409 `draft_expired`: the draft's days are over. Run it again for a new one. */
export class DraftExpiredError extends ZaerError {
  override name = "DraftExpiredError";
}

/** 409 `draft_not_ready`: something is missing before it can start. */
export class DraftNotReadyError extends ZaerError {
  override name = "DraftNotReadyError";
  readonly reasons = this.field<CantStart[]>("reasons");
}

/** 409 `idempotency_mismatch`: the key came with another body, or the first request is still being made. */
export class IdempotencyMismatchError extends ZaerError {
  override name = "IdempotencyMismatchError";
}

/** 429 `draft_limit`: 5 open drafts, or 20 new ones today. */
export class DraftLimitError extends ZaerError {
  override name = "DraftLimitError";
  readonly which = this.field<DraftLimit>("which");
  /** A time, as ISO 8601. */
  readonly retry_at = this.field<string | null>("retry_at");
}

/** 429 `coupon_tries`: 5 wrong coupon codes today. */
export class CouponTriesError extends ZaerError {
  override name = "CouponTriesError";
  /** A time, as ISO 8601. */
  readonly retry_at = this.field<string | null>("retry_at");
}

/** 503 `runs_paused`: new runs are paused for a short while. Nothing was spent. */
export class RunsPausedError extends ZaerError {
  override name = "RunsPausedError";
}

/** 429 `daily_limit`: the tested site's runs for today, counted across all customers, are used up. */
export class DailyLimitError extends ZaerError {
  override name = "DailyLimitError";
  /** A time, as ISO 8601. */
  readonly retry_at = this.field<string | null>("retry_at");
}

/** 422 `upload_not_ready`: the upload isn't `ready` (still waiting for its file, or refused). */
export class UploadNotReadyError extends ZaerError {
  override name = "UploadNotReadyError";
}

/** 422 `bad_file`: the file isn't a PNG, JPEG or WebP picture within the limits. */
export class BadFileError extends ZaerError {
  override name = "BadFileError";
}

/** 422 `unknown_screen`: a link or a not-simulated area names a screen the design doesn't have. */
export class UnknownScreenError extends ZaerError {
  override name = "UnknownScreenError";
}

/** 422 `area_outside_screen`: an area reaches past its screen's edges. */
export class AreaOutsideScreenError extends ZaerError {
  override name = "AreaOutsideScreenError";
}

/** 422 `too_many_screens`: more than 30 screens or 300 links. */
export class TooManyScreensError extends ZaerError {
  override name = "TooManyScreensError";
}

/** 403 `pictures_kept_inside`: the run keeps its pictures inside Zaer: open them on zaer.ai. */
export class PicturesKeptInsideError extends ZaerError {
  override name = "PicturesKeptInsideError";
}

/** 409 `check_pending`: a picture check still going can't be deleted; delete it once it is ready or failed. */
export class CheckPendingError extends ZaerError {
  override name = "CheckPendingError";
}
