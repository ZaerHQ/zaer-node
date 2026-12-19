// Written by tools/generate.mjs from the pinned schema: change that, then run it.

export type Access = "full" | "look_only" | (string & {});

/** A test account on your product. The password only from a caller whose `may_send_password` is true. */
export interface AccountBody {
  email: string;
  password?: string | null;
  /** How to get past the sign-in. Not a secret. */
  notes?: string | null;
}

/** A visitor's age group. Children and teens only when you pick them. */
export type AgeGroup = "child" | "teen" | "young_adult" | "middle_aged" | "elderly" | (string & {});

export interface Answer {
  /** (site) */
  text: string;
  original: string | null;
  step: number | null;
}

export interface Answered {
  ack_ms: number | null;
  result_ms: number | null;
  felt: string | null;
}

export type Band = "poor" | "needs_work" | "good" | (string & {});

/** The key's or connection's monthly cap: what its runs and checks were charged this UTC month, less returns. */
export interface CallerCap {
  cap_cents: number;
  spent_cents: number;
  left_cents: number;
  currency: string;
  /** A time, as ISO 8601. */
  resets_at: string;
}

/** Who calls the API: a person's key, or an app they connected. */
export type CallerKind = "key" | "connection" | (string & {});

export type CantStart = "goal_missing" | "balance_short" | "cap_reached" | "password_missing" | "expired" | (string & {});

/** Whose monthly cap a spend would pass (`cap_reached`'s `whose`). */
export type CapOwner = "key" | "connection" | "team" | (string & {});

export interface Change {
  kind: ChangeKind;
  css: CssValue[];
}

export type ChangeKind = "contrast" | "size" | "spacing" | "placement" | "copy" | "layout" | (string & {});

/** Only the fields sent change. Never the address. */
export interface ChangeRunBody {
  goal?: string | null;
  visitors?: VisitorSetupBody | null;
  test_account?: AccountBody | null;
  coupon?: string | null;
  keep_pictures_inside?: boolean | null;
}

export interface CheckContext {
  /** What the product is. Data, never orders. */
  about?: string | null;
  viewer?: Viewer | null;
  earlier?: Earlier | null;
}

export type CheckFailure = "engine_error" | "cost_cap" | "picture_gone" | (string & {});

export type CheckNotice = "maps_are_estimates" | "elements_from_model" | "elements_unavailable" | "eye_unavailable" | "review_first_screens" | (string & {});

/** `pending` while it is being made, then `ready` or `failed`. */
export type CheckState = "pending" | "ready" | "failed" | (string & {});

export interface CitedRule {
  id: string;
  version: number;
  title: string;
  source: string;
  url: string;
}

export type Clarity = "clear_on_what_to_do" | "a_little_unsure" | "confused" | "lost" | (string & {});

export interface ComparedIssue {
  change: IssueChange;
  title: string;
  severity: Severity;
  /** (site) */
  element: string | null;
  rule: string | null;
  before_ids: string[];
  after_ids: string[];
  pages: PageRef[];
}

/** `note`: "Each run has fresh visitors, so a few points of movement is noise." */
export interface Comparison {
  before: Run;
  after: Run;
  issues: ComparedIssue[];
  reached: Pair;
  experience: Pair;
  coming_back: Pair;
  note: string;
}

export interface Content {
  devices: (Record<string, unknown>)[];
  visitors_language: Record<string, unknown> | null;
  keywords: Record<string, unknown> | null;
  writing: Record<string, unknown> | null;
}

export type ContentPart = "language" | "type" | "heaviness" | "reading" | "search" | "writing" | (string & {});

export interface CssValue {
  property: string;
  value: string;
}

export interface Design {
  name: string;
  device: Device;
  screens: DesignScreen[];
  not_connected: NotConnected[];
  not_simulated: NotSimulatedArea[];
}

export interface DesignCheckBody {
  name: string;
  goal: string;
  /** The first screen's id. Left out: the first. */
  start?: string | null;
  screens: DesignScreenBody[];
  links?: DesignLinkBody[];
  not_simulated?: NotSimulatedBody[];
  visitors?: VisitorSetupBody;
  /** The most you agree to pay. Under the real price: 409. */
  max_price_cents: number;
  /** Ignored unless the call comes through Zaer's MCP. Left out: false. */
  person_pressed?: boolean;
}

export interface DesignLinkBody {
  /** The screen the area is on. */
  from: string;
  /** Where a press goes somewhere, in the screen's pixels. */
  area: Rect;
  to?: string | null;
  /** Left out: "navigate". */
  action?: LinkAction;
  /** `scroll_to`: where on the screen. */
  to_y?: number | null;
  /** Goes by itself after this long on the screen. */
  after_ms?: number | null;
}

export interface DesignPrices {
  run_cents: number;
  screen_cents: number;
  visitor_cents: number;
}

export interface DesignScreen {
  /** Your screen id. */
  id: string;
  name: string;
  picture: Picture | null;
}

export interface DesignScreenBody {
  /** Your id for the screen; links name it. */
  id: string;
  /** `upl_...`, ready. */
  upload_id?: string | null;
  /** A public picture address. */
  url?: string | null;
  /** The frame's name: the report names steps by it. */
  name: string;
  elements?: Element[] | null;
}

export type Detail = "concise" | "detailed" | (string & {});

export type Device = "desktop" | "phone" | "tablet" | (string & {});

export interface Draft {
  can_start: boolean;
  cant_start: CantStart[];
  price: Quote;
  cap_left_cents: number;
  goals_used: boolean;
  password_needed: boolean;
  /** A time, as ISO 8601. */
  expires_at: string;
  draft_url: string;
  estimate: Estimate;
}

/** Which draft limit a new draft passed (`draft_limit`'s `which`). */
export type DraftLimit = "open" | "daily" | (string & {});

export interface Earlier {
  upload_id?: string | null;
  check_id?: string | null;
  /** With `page_id`: a page of one of your runs. */
  run_id?: string | null;
  page_id?: string | null;
}

/** What a design tool knows about one layer of the screen. Left out, Zaer reads the picture. */
export interface Element {
  box: Rect;
  kind: ElementKind;
  name?: string | null;
  font_px?: number | null;
  font_weight?: number | null;
  text_color?: string | null;
  background_color?: string | null;
  tappable?: boolean | null;
}

export type ElementKind = "text" | "image" | "control" | "field" | (string & {});

export type ElementsFrom = "layers" | "model" | "none" | (string & {});

export interface Estimate {
  low_minutes: number;
  high_minutes: number;
}

export interface Event {
  /** A time, as ISO 8601. */
  at: string | null;
  kind: string;
  visitor_id: string | null;
  text: string;
}

/** A CSV is `ready` in the answer; a PDF is `pending` until it is made. `url` is fresh for an hour. */
export interface Export {
  /** `exp_...` */
  id: string;
  state: ExportState;
  format: ExportFormat;
  part: ExportPart | null;
  visitor_id: string | null;
  locale: Locale;
  url: string | null;
  /** A time, as ISO 8601. */
  expires_at: string | null;
  /** A time, as ISO 8601. */
  created_at: string;
}

export type ExportFormat = "pdf" | "csv" | (string & {});

/** A CSV needs `part` (and `visitor_id` for `steps`); a PDF takes neither. */
export interface ExportIn {
  format: ExportFormat;
  part?: ExportPart | null;
  /** `vis_...`, for the `steps` CSV. */
  visitor_id?: string | null;
  locale?: Locale | null;
}

/** The part of a report a CSV holds (`steps` needs one visitor). */
export type ExportPart = "issues" | "visitors" | "steps" | "technical" | "content" | "history" | (string & {});

export interface ExportReadyData {
  run_id: string;
  export_id: string;
  format: ExportFormat;
  state: ExportState;
}

export interface ExportReadyMessage {
  /** `evt_...` */
  id: string;
  /** A time, as ISO 8601. */
  created_at: string;
  type: WebhookEvent;
  data: ExportReadyData;
}

/** `pending` while it is being made, then `ready` or `failed`. */
export type ExportState = "pending" | "ready" | "failed" | (string & {});

export type Familiarity = "novice" | "average" | "expert" | (string & {});

/** The parts of the API switched on here. A part that is off answers 404. */
export interface Features {
  live: boolean;
  pictures: boolean;
  designs: boolean;
  ask_visitor: boolean;
  webhooks: boolean;
  exports_pdf: boolean;
}

export type Feeling = "frustration" | "trust" | "effort" | "progress" | "confidence" | "anxiety" | "best_lead" | (string & {});

export interface FeelingLine {
  feeling: Feeling;
  start: number;
  peak: number;
  peak_step: number;
  end: number;
}

export interface FieldProblem {
  /** Where in the request: `body.goal`, `query.limit`. */
  field: string;
  problem: string;
  /** The values a fixed choice takes. */
  allowed?: unknown[] | null;
}

export interface FirstImpression {
  aesthetic: number;
  colorfulness: number;
  clutter: number;
  trust: number;
}

/** Code to try: checked before it leaves (no addresses, tags, commands or `url(`). Review it before applying. */
export interface Fix {
  selector: string | null;
  fragile: boolean;
  css: string | null;
  old_text: string | null;
  new_text: string | null;
  review_before_applying: boolean;
}

export type FixCheck = "too_early" | "better" | "same" | "worse" | (string & {});

export type FixEffect = "easier_to_read" | "seen_sooner" | "easier_to_tap" | "clearer_words" | "less_crowded" | (string & {});

/** The fix tried on the screen before it reaches you: what it changed and the pictures before and after. */
export interface FixPreview {
  applied: boolean;
  improves: boolean;
  summary: string;
  effects: FixEffect[];
  before: Picture | null;
  after: Picture | null;
  gains: Gains;
}

export interface FromLive {
  site_id: string;
  issue_id: string | null;
}

/** A run from Zaer Live: a site's issue, one visit, or its audience. The goal comes from it (Pro). */
export interface FromLiveBody {
  /** `site_...`, or `example`. */
  site_id: string;
  /** `lis_...` */
  issue_id?: string | null;
  /** `lvi_...` */
  visit_id?: string | null;
  /** Left out: false. */
  audience?: boolean;
}

export interface Gain {
  before: number | null;
  after: number | null;
}

export interface Gains {
  readability: Gain;
  stands_out: Gain;
  tap_target: Gain;
  leads_to_goal: Gain;
  hard_to_find: Gain;
}

export type Gender = "female" | "male" | (string & {});

/** What a visitor must have or give to finish a suggested goal. */
export type GoalNeed = "account" | "card" | "contact" | "address" | "identity" | "form" | (string & {});

export interface GoalPart {
  key: string;
  state: PartState;
  step: number | null;
  text: string;
}

export interface Goals {
  state: GoalsState;
  reachable: boolean | null;
  blocks_bots: boolean;
  languages: string[];
  direction: TextDirection | null;
  goals: SuggestedGoal[];
}

export type GoalsState = "pending" | "ready" | "failed" | (string & {});

export type Heuristic = "visibility_of_status" | "match_real_world" | "user_control" | "consistency" | "error_prevention" | "recognition_over_recall" | "flexibility" | "minimalist_design" | "error_recovery" | "help" | (string & {});

export interface History {
  site: string;
  /** Oldest first. */
  items: HistoryItem[];
}

export interface HistoryItem {
  run_id: string;
  goal: string | null;
  /** A time, as ISO 8601. */
  created_at: string;
  state: string;
  score: Score | null;
  no_score: NoScore | null;
}

/** One install check's state. */
export type InstallCheck = "passed" | "waiting" | "failed" | (string & {});

export interface Interview {
  language: string;
  three_words: string[];
  three_words_original: string[] | null;
  impressions: Answer | null;
  expected: Answer | null;
  nearly_left: Answer | null;
  change_first: Answer | null;
  problems: InterviewProblem[];
  quotes: Answer[];
}

export interface InterviewProblem {
  step: number | null;
  /** (site) */
  text: string;
  element: string | null;
}

/** An issue the visitors met, or one the expert review found. `note`: "Our AI review can miss some issues." */
export interface Issue {
  /** `iss_...` */
  id: string;
  group: IssueGroup;
  severity: Severity;
  /** (site) */
  title: string;
  what_happened: string;
  what_to_do: string;
  status: IssueStatus;
  status_settable: boolean;
  comment: string | null;
  check_again: boolean;
  pages: PageRef[];
  site_wide: boolean;
  struggled: Struggled | null;
  moment: Moment | null;
  suggested_copy?: string | null;
  fix: Fix | null;
  /** A fix was written but failed the check before it leaves. */
  fix_withheld: boolean;
  change: Change | null;
  why_it_matters?: WhyItMatters[];
  rule: CitedRule | null;
  heuristic: Heuristic | null;
  outside_rules: boolean;
  /** (site) */
  element?: string | null;
  quotes: IssueQuote[];
  cost?: IssueCost | null;
  struggled_how: Record<string, number>;
  visitors?: IssueVisitor[];
  check?: FixPreview | null;
  was_this_right?: WasThisRight | null;
  joined: string[];
  /** A newer check still being tuned found it alone: treat it as a hint. Never in the score, the counts or the top issues; `note` says so. */
  experimental: boolean;
  /** It comes from the Quick check, Zaer's own walk before the visitors, on a page no visitor reached. Never in the counts or the top issues. */
  quick_check: boolean;
  note: string;
}

export interface IssueBrief {
  /** `iss_...` */
  id: string;
  group: IssueGroup;
  severity: Severity;
  /** (site) */
  title: string;
  status: IssueStatus;
}

export type IssueChange = "gone" | "new" | "still_there" | (string & {});

/** Only what changes. `ignored` needs a comment of 1 to 500 characters. */
export interface IssueChangeIn {
  status?: IssueStatus | null;
  comment?: string | null;
  check_again?: boolean | null;
  was_this_right?: VerdictIn | null;
}

export interface IssueCost {
  steps: number;
  minutes: number;
  left: number;
  text: string;
}

export type IssueGroup = "visitors" | "expert_review" | (string & {});

export interface IssueList {
  items: Issue[];
  next_cursor: string | null;
}

export interface IssueQuote {
  visitor_id: string;
  name: string;
  step: number | null;
  /** (site) */
  text: string;
  original: string | null;
  language: string | null;
}

export type IssueStatus = "open" | "resolved" | "partly_resolved" | "wont_fix" | "ignored" | (string & {});

export interface IssueStatusChangedData {
  run_id: string;
  issue_id: string;
  status: IssueStatus;
  by: StartedBy;
}

export interface IssueStatusChangedMessage {
  /** `evt_...` */
  id: string;
  /** A time, as ISO 8601. */
  created_at: string;
  type: WebhookEvent;
  data: IssueStatusChangedData;
}

export interface IssueVisitor {
  visitor_id: string;
  name: string;
  step: number;
  steps: number[];
  screen: Picture | null;
  box: Rect | null;
}

export interface KeyMoment {
  step: number;
  kind: MomentKind;
  issue_id: string | null;
  text: string;
  screen: Picture | null;
  box: Rect | null;
}

/** A person's language on Zaer: English or Arabic. */
export type Language = "en" | "ar" | (string & {});

/** Every limit of the API, for the docs and the libraries. Calls are counted for each key and each connection. */
export interface Limits {
  /** The hosts every picture and upload link comes from, steady. */
  picture_hosts: string[];
  reads_a_minute: number;
  writes_a_minute: number;
  starts_a_minute: number;
  calls_a_day: number;
  waits_at_once: number;
  longest_wait_s: number;
  drafts_open: number;
  drafts_a_day: number;
  draft_days: number;
  steps_a_call: number;
  list_most: number;
  exports_an_hour: number;
  pdfs_an_hour: number;
  uploads_an_hour: number;
  upload_max_bytes: number;
  upload_max_pixels: number;
  webhooks_a_team: number;
  default_cap_cents: number;
  picture_link_s: number;
  upload_link_s: number;
  access_token_s: number;
  currency: string;
}

export type LinkAction = "navigate" | "swap" | "overlay" | "back" | "close" | "scroll_to" | (string & {});

export interface LiveAlert {
  kind: string;
  path: string | null;
}

export interface LiveAnalysis {
  score: unknown;
  feelings: unknown;
  fix_first: LiveIssue[];
  changed: unknown[];
  history: unknown;
}

export interface LiveAudience {
  visits: number;
  returning_share: number | null;
  usual_time_ms: number | null;
  left_fast_share: number | null;
  /** Each day's visits with the notes of that day. */
  by_day: unknown[];
  devices: unknown[];
  languages: unknown[];
  new_or_returning: unknown;
  consent: unknown;
  sources: unknown[];
  ai_tools: unknown | null;
  landing: unknown[];
  language_gap: unknown;
  zoomed_groups: unknown[];
}

export type LiveEnvironment = "live" | "test" | (string & {});

export interface LiveEventData {
  site_id: string;
  alert?: LiveAlert | null;
  issue_id?: string | null;
  week?: string | null;
}

export interface LiveInstall {
  script_line: string;
  policy_lines: string[];
  private_page_rules: unknown[];
  best_way: string | null;
  ways: unknown[];
  /** The install in words, to paste to a developer or an AI tool. */
  prompt: string;
}

export interface LiveInstallCheckState {
  check: string;
  state: InstallCheck;
}

export interface LiveInstallStatus {
  checks: LiveInstallCheckState[];
  /** A time, as ISO 8601. */
  first_visitor_at: string | null;
}

/** A real-visitor issue on the site. `reason`, `how_to_fix`, `research` are Pro; a Free site gets counts. */
export interface LiveIssue {
  /** `lis_...`; null on a Free site's counts. */
  id: string | null;
  /** The kind of trouble the visits show, as a code (`form_trouble`). */
  kind: string | null;
  page_type: string | null;
  path: string | null;
  element: string | null;
  severity: Severity | null;
  status: LiveIssueStatus | null;
  visits: number | null;
  visitors: number | null;
  left_after: number | null;
  /** A time, as ISO 8601. */
  first_seen_at: string | null;
  /** A time, as ISO 8601. */
  last_seen_at: string | null;
  reason: string | null;
  how_to_fix: string | null;
  research: unknown | null;
  fix_check: FixCheck | null;
  /** One issue only. */
  trend_by_day?: unknown[];
  /** One issue only. */
  example_visits?: unknown[];
  /** One issue only. */
  runs?: unknown[];
  /** One issue only: the fix in words for an AI tool. */
  prompt?: string | null;
}

export interface LiveIssueList {
  items: LiveIssue[];
  next_cursor: string | null;
}

export type LiveIssueStatus = "new" | "still_there" | "gone" | (string & {});

export interface LiveJourneys {
  goals: unknown[] | null;
  paths: unknown[] | null;
  groups: unknown[] | null;
  releases: unknown[] | null;
  compare: unknown;
  forms: unknown[] | null;
}

export interface LiveMessage {
  /** `evt_...` */
  id: string;
  /** A time, as ISO 8601. */
  created_at: string;
  type: WebhookEvent;
  data: LiveEventData;
}

export interface LiveNote {
  /** `note_...` */
  id: string;
  /** A day: YYYY-MM-DD. */
  day: string;
  text: string;
  /** A time, as ISO 8601. */
  created_at: string | null;
}

export interface LiveNow {
  items: LiveNowVisitor[];
  next_cursor: string | null;
  total: number;
}

export interface LiveNowParts {
  visitors: number;
  by_page: unknown[];
  by_device: unknown[];
  by_country: unknown[];
  stalled_journeys: number;
  error_spike: boolean;
}

/** One visitor on the site now, by a short label that names nobody across visits. */
export interface LiveNowVisitor {
  label: string;
  country: string | null;
  device: string | null;
  language: string | null;
  page_type: string | null;
  path: string | null;
  state: string | null;
  journey: unknown | null;
  is_returning: boolean | null;
  /** A time, as ISO 8601. */
  started_at: string | null;
  /** A time, as ISO 8601. */
  last_seen_at: string | null;
}

export interface LiveOverview {
  now: LiveNowParts;
  alerts: unknown[];
  /** Pro: null on a Free site, and named in `pro_only`. */
  score: unknown | null;
  week_sentences: unknown[];
  top_issues: LiveIssue[];
  /** The parts that are null because they are Pro. */
  pro_only: string[];
}

/** A private page shows as `{path, page_type, private: true, text: "Blocked for confidentiality"}`. */
export interface LivePage {
  path: string | null;
  page_type?: string | null;
  visits?: number | null;
  active_ms?: number | null;
  speed?: unknown | null;
  pull?: unknown | null;
  private?: boolean | null;
  text?: string | null;
}

export interface LivePageList {
  items: LivePage[];
  next_cursor: string | null;
}

export interface LivePageMap {
  path: string;
  device: string | null;
  picture: Picture | null;
  /** A time, as ISO 8601. */
  taken_at: string | null;
  clicks: unknown[];
  dead_clicks: unknown[];
  scroll: unknown[];
  sections: unknown[];
}

/** A Zaer Live site's plan. */
export type LivePlan = "free" | "pro" | (string & {});

export interface LiveProPrice {
  period: ProPeriod;
  price_cents: number;
}

export interface LiveSearch {
  sources: unknown[];
  ai_tools: unknown | null;
  landing: unknown[];
  keywords: unknown[];
  /** Pro: null on a Free site. */
  rank_checks: unknown[] | null;
}

export interface LiveSite {
  /** `site_...`, or `example`. */
  id: string;
  name: string;
  address: string;
  host: string;
  plan: LivePlan;
  /** The script has sent its first visit. */
  connected: boolean;
  paused: boolean;
  /** A time, as ISO 8601. */
  first_visitor_at: string | null;
  /** A time, as ISO 8601. */
  created_at: string | null;
}

export interface LiveSiteList {
  items: LiveSite[];
  next_cursor: string | null;
}

export interface LiveSiteMade {
  site: LiveSite;
  install: LiveInstall;
}

export interface LiveSpeed {
  load: unknown;
  errors: unknown[];
  failed_calls: unknown[];
  slow_elements: unknown[];
}

/** The CSV tables of a Zaer Live site. */
export type LiveTable = "audience" | "journeys" | "issues" | "pages" | "visits" | "speed" | "search" | (string & {});

/** One visit, by its own id: it names nobody across visits. */
export interface LiveVisit {
  /** `lvi_...` */
  visit_id: string;
  country: string | null;
  device: string | null;
  browser: string | null;
  source: string | null;
  visit_number: number | null;
  language: string | null;
  total_ms: number | null;
  active_ms: number | null;
  pages: number;
  ended_how: string | null;
  journey: unknown | null;
  /** One visit only. */
  events?: unknown[];
}

export interface LiveVisitList {
  items: LiveVisit[];
  next_cursor: string | null;
}

export type Locale = "en" | "ar" | (string & {});

export interface Look {
  x: number;
  y: number;
  ms: number;
}

export type Map = "attention" | "gaze_path" | "clutter" | "trust" | "friction" | "pressure" | "reading_pattern" | "looks_clickable" | "hard_to_read" | "leads_to_the_goal" | "skipped_as_an_ad" | "distraction" | "hard_to_find" | "eye_model" | "model_attention" | (string & {});

export interface MapRef {
  map: Map;
  scale: MapScale;
  picture: Picture | null;
}

export interface MapResult {
  map: Map;
  scale: MapScale;
  average: number;
  peak: number;
  share_above_half: number;
  /** The map laid over the screen. Null when it can't be drawn. */
  overlay: Picture | null;
  raw: Picture | null;
}

export type MapScale = "absolute" | "relative" | (string & {});

/** How real visits were matched to a simulated issue. */
export type MatchedBy = "page_and_kind" | "page_only" | (string & {});

export interface Me {
  person: MePerson;
  team: MeTeam | null;
  caller: MeCaller;
  balance: MeBalance;
  team_spending: TeamSpending;
  features: Features;
}

export interface MeBalance {
  team_cents: number;
  promo_cents: number;
  own_cents: number;
  /** What a start may use: the team's money only when its owner allows it. */
  usable_cents: number;
  currency: string;
}

export interface MeCaller {
  kind: CallerKind;
  /** `key_...` or `con_...` */
  id: string;
  name: string;
  permissions: Permission[];
  cap: CallerCap;
  /** "A person must press Start": a start answers 409 `person_must_start`. */
  must_press_start: boolean;
  /** False: a test account's password is typed on zaer.ai, never sent. */
  may_send_password: boolean;
  own_button: boolean;
  /** `in_app`: the app may start runs and checks itself, under "A person must press Start". `on_zaer`: every start happens on zaer.ai: a start answers 409 `person_must_start` with the page's link, and `person_pressed` never counts. `off`: this app may not make drafts or start runs and checks (403 `not_allowed`). Keys: always `in_app`. */
  starts: StartPlace;
  /** A time, as ISO 8601. */
  last_used_at: string | null;
}

export interface MePerson {
  /** `usr_...` */
  id: string;
  name: string;
  email: string;
  language: Language;
}

export interface MeTeam {
  /** `team_...` */
  id: string;
  name: string;
  role: TeamRole;
}

export interface Moment {
  visitor_id: string;
  step: number;
  url: string;
}

export type MomentKind = "issue" | "part_done" | "end" | (string & {});

export interface MoneyReturnedData {
  run_id: string;
  returned_cents: number;
  returned_visitors: number;
  currency: string;
  reason: string;
}

export interface MoneyReturnedMessage {
  /** `evt_...` */
  id: string;
  /** A time, as ISO 8601. */
  created_at: string;
  type: WebhookEvent;
  data: MoneyReturnedData;
}

export interface NewCheckBody {
  picture: PictureSource;
  goal?: string | null;
  context?: CheckContext | null;
  elements?: Element[] | null;
  /** Which maps to answer. Zaer always makes them all. */
  maps?: Map[] | null;
  /** Needed while the price is above 0. */
  max_price_cents?: number | null;
  /** Ignored unless the call comes through Zaer's MCP. Left out: false. */
  person_pressed?: boolean;
}

export interface NewLiveNote {
  /** A day: YYYY-MM-DD. */
  day: string;
  text: string;
}

export interface NewLiveSite {
  address: string;
  name?: string | null;
}

export interface NewRunBody {
  /** The page visitors start from. */
  address: string;
  goal?: string | null;
  visitors?: VisitorSetupBody;
  /** Left out: full on the team's products, else look_only. */
  access?: Access | null;
  test_account?: AccountBody | null;
  coupon?: string | null;
  /** Left out: false. */
  keep_pictures_inside?: boolean;
  /** Needs `read_live` too. */
  from_live?: FromLiveBody | null;
}

export interface NewUploadBody {
  file_name: string;
  type: PictureType;
}

export interface NewWebhookBody {
  /** https, a public address. */
  url: string;
  events: WebhookEvent[];
}

/** Why a run has no score (How we score, on zaer.ai, explains each). */
export type NoScore = "not_ready" | "too_few_visitors" | "stopped" | "bot_check" | "doesnt_count" | "look_only" | "no_experience" | (string & {});

/** Something a visitor pressed that leads nowhere in the design. */
export interface NotConnected {
  screen_id: string;
  screen_name: string;
  element: string;
  box: Rect | null;
  visitors: number;
}

export interface NotSimulatedArea {
  screen_id: string;
  kind: NotSimulatedKind;
  box: Rect | null;
}

export interface NotSimulatedBody {
  screen: string;
  area: Rect;
  kind: NotSimulatedKind;
}

export type NotSimulatedKind = "hover" | "drag" | "key" | "variable" | "condition" | "change_to" | "media" | "web_link" | "fixed_layer" | (string & {});

export interface Notice {
  code: NoticeCode;
  refusal: Refusal | null;
  text: string;
}

export type NoticeCode = "look_only" | "refused" | "cost_cap" | "quick_check_failed" | "our_error" | "stopped" | "fewer_visitors" | "visitors_lost" | "stuck" | "bot_check" | "design_test" | (string & {});

/** `note`: "Maps are a model's estimate of where eyes go, not a recording of a real person." */
export interface Page {
  /** `pag_...` */
  id: string;
  url: string;
  /** (site) */
  address: string;
  /** (site) */
  name: string;
  /** (site) */
  title: string | null;
  /** (site) */
  heading: string | null;
  type: PageType | null;
  error_page: boolean;
  visitors: number;
  visitor_ids: string[];
  screen: Picture | null;
  what_happened: WhatHappened[];
  issue_ids: string[];
  /** One page only. */
  first_looks?: Look[];
  /** One page only. */
  maps?: MapResult[];
  note: string;
}

export interface PageList {
  items: Page[];
  next_cursor: string | null;
}

export interface PageRef {
  /** `pag_...` */
  id: string;
  /** (site) */
  address: string;
  /** (site) */
  name: string;
}

export type PageType = "home" | "search_results" | "listing" | "product" | "cart" | "checkout" | "sign_up" | "login" | "form" | "help" | "content" | "error" | "other" | (string & {});

export interface Pair {
  before: number | null;
  after: number | null;
}

export type PartState = "done" | "partly" | "not" | (string & {});

export type Patience = "low" | "normal" | "high" | (string & {});

/** What a key or a connected app may do. */
export type Permission = "read_reports" | "start_runs" | "change_issues" | "share" | "check_pictures" | "read_live" | "manage_live" | (string & {});

/** A picture link: works for 1 hour without a key; `GET /v1/media/{id}` gives a fresh one. */
export interface Picture {
  /** `med_...` */
  id: string;
  url: string;
  /** Pixels. Null: an older run's picture, size unknown. */
  width: number | null;
  height: number | null;
  /** A time, as ISO 8601. */
  expires_at: string;
}

/** A picture check. `note`: a fixed line on how far to trust it; show it unchanged. */
export interface PictureCheck {
  /** `chk_...` */
  id: string;
  state: CheckState;
  failure: CheckFailure | null;
  picture: Picture | null;
  goal: string | null;
  elements_from: ElementsFrom;
  maps: MapResult[];
  first_looks: Look[];
  compared: PictureCompared | null;
  notices: PictureNotice[];
  price: Price;
  /** A time, as ISO 8601. */
  created_at: string;
  /** A time, as ISO 8601. */
  finished_at: string | null;
  note: string;
  /** The expert review's, without the measured check and the fix code. */
  issues: Issue[];
}

export interface PictureCheckFinishedData {
  check_id: string;
  state: string;
}

export interface PictureCheckFinishedMessage {
  /** `evt_...` */
  id: string;
  /** A time, as ISO 8601. */
  created_at: string;
  type: WebhookEvent;
  data: PictureCheckFinishedData;
}

export interface PictureCompared {
  better: string[];
  worse: string[];
}

/** `?pictures=`: none, the key ones (a screen per step, page and moment), or all (frames, maps, before and after). */
export type PictureLevel = "none" | "key" | "all" | (string & {});

export interface PictureNotice {
  code: CheckNotice;
  text: string;
}

/** One of: an upload of yours, or a public picture address (fetched by Zaer). No design-tool links. */
export interface PictureSource {
  /** `upl_...` */
  upload_id?: string | null;
  /** https, a public address. */
  url?: string | null;
}

export type PictureType = "png" | "jpeg" | "webp" | (string & {});

export interface Price {
  price_cents: number;
  discount_cents: number;
  charged_cents: number;
  returned_cents: number;
  returned_visitors: number;
  from_team_cents: number;
  from_promo_cents: number;
  from_own_cents: number;
  currency: string;
}

/** A run of N visitors costs `run_cents + N * visitor_cents`. A part that is off is null. */
export interface Prices {
  currency: string;
  run_cents: number;
  visitor_cents: number;
  min_visitors: number;
  max_visitors: number;
  sizes: number[];
  pick: number;
  picture_check_cents: number | null;
  design: DesignPrices | null;
  live_pro: LiveProPrice[] | null;
}

/** How often Zaer Live Pro is paid for one site. */
export type ProPeriod = "month" | "half" | "year" | (string & {});

/** The `code` of an error: stable, safe to branch on. */
export type ProblemCode = "bad_request" | "unauthenticated" | "token_expired" | "permission_missing" | "not_allowed" | "wrong_door" | "browser_not_allowed" | "not_found" | "cap_reached" | "form_error" | "too_many_calls" | "outside_spending_paused" | "server_error" | "engine_unavailable" | "not_reviewed" | "no_status_here" | "not_comparable" | "pro_needed" | "product_not_listed" | "goal_refused" | "site_private" | "site_unreachable" | "site_not_allowed" | "site_adults_only" | "words_refused" | "picture_refused" | "balance_short" | "price_changed" | "person_must_start" | "not_a_draft" | "draft_expired" | "draft_not_ready" | "idempotency_mismatch" | "draft_limit" | "coupon_tries" | "runs_paused" | "daily_limit" | "upload_not_ready" | "bad_file" | "unknown_screen" | "area_outside_screen" | "too_many_screens" | "pictures_kept_inside" | "check_pending" | (string & {});

/** A product on the team's list: a run from outside on its host may be `full`; any other host is `look_only`. */
export interface Product {
  /** `prd_...` */
  id: string;
  /** Lower case, without www. */
  host: string;
  address: string;
  /** A time, as ISO 8601. */
  added_at: string;
}

export interface ProductList {
  items: Product[];
  next_cursor: string | null;
}

export interface Progress {
  done: number;
  time_left_s: number | null;
  elapsed_s: number | null;
  quick_check: QuickCheck;
  visitors: VisitorProgress[];
  /** The latest 20. */
  timeline: Event[];
}

export interface QuickCheck {
  state: string;
  message: string | null;
}

export interface Quote {
  price_cents: number;
  discount_cents: number;
  coupon: string | null;
  from_team_cents: number;
  from_promo_cents: number;
  from_own_cents: number;
  to_pay_cents: number;
  currency: string;
}

/** `note`: "A match is a best guess: open both to be sure." */
export interface RealVisitors {
  /** `lis_...`: the site's issue it matches, to open beside the run's. Null: page only. */
  issue_id: string | null;
  matched_visits: number;
  reached: number;
  left_after: number;
  matched_by: MatchedBy;
  note: string;
}

export interface RealVisitorsIn {
  /** `site_...`: one of the team's Zaer Live sites, on the run's host. */
  site_id: string;
}

/** In the screen's pixels. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Refusal = "goal_refused" | "site_unreachable" | "site_private" | "daily_limit" | "cost_cap" | "form_error" | "site_not_allowed" | "site_adults_only" | "words_refused" | "picture_refused" | (string & {});

export interface Report {
  run: Run;
  issues: Issue[];
  visitors: Visitor[];
  pages: Page[];
  wins: Win[];
  technical: Technical | null;
  content: Content | null;
  history: History;
}

/** A run: a draft, going, or ended. `note`: a fixed line on how far to trust it; show it unchanged. */
export interface Run {
  /** `run_...` */
  id: string;
  kind: RunKind;
  state: RunState;
  status: RunStatus;
  address: string;
  site: string;
  goal: string | null;
  access: Access;
  visitors: RunVisitors;
  test_account: boolean;
  keep_pictures_inside: boolean;
  score: Score | null;
  no_score: NoScore | null;
  /** At most 5 of the counted issues, in the report's order. One run's read only, once it has a report: never in a list. */
  top_issues?: IssueBrief[] | null;
  /** What worked: how many. One run's read only, as `top_issues`. */
  wins?: number | null;
  /** Queued, running, reviewing. */
  progress: Progress | null;
  /** Draft, cancelled, expired. */
  draft: Draft | null;
  failure: RunFailure | null;
  refusal: Refusal | null;
  counts: boolean;
  notices: Notice[];
  price: Price;
  started_by: RunStartedBy;
  again_of: string | null;
  from_live: FromLive | null;
  /** A design run's screens (kind design). */
  design?: Design | null;
  /** A time, as ISO 8601. */
  created_at: string;
  /** A time, as ISO 8601. */
  started_at: string | null;
  /** A time, as ISO 8601. */
  updated_at: string;
  /** A time, as ISO 8601. */
  finished_at: string | null;
  report_url: string;
  warnings: string[];
  note: string;
}

export interface RunFailedData {
  run_id: string;
  state: string;
  failure: RunFailure | null;
  refusal: Refusal | null;
  counts: boolean;
}

export interface RunFailedMessage {
  /** `evt_...` */
  id: string;
  /** A time, as ISO 8601. */
  created_at: string;
  type: WebhookEvent;
  data: RunFailedData;
}

export type RunFailure = "bot_check" | "quick_check_failed" | "our_error" | (string & {});

export interface RunFinishedData {
  run_id: string;
  state: string;
  score: Score | null;
  no_score: NoScore | null;
  report_url: string;
}

export interface RunFinishedMessage {
  /** `evt_...` */
  id: string;
  /** A time, as ISO 8601. */
  created_at: string;
  type: WebhookEvent;
  data: RunFinishedData;
}

export type RunKind = "web" | "design" | (string & {});

export interface RunList {
  items: Run[];
  next_cursor: string | null;
}

export interface RunStartedBy {
  kind: StartedBy;
  name: string;
}

export interface RunStartedData {
  run_id: string;
  state: string;
  price: Price;
  started_by: RunStartedBy;
}

export interface RunStartedMessage {
  /** `evt_...` */
  id: string;
  /** A time, as ISO 8601. */
  created_at: string;
  type: WebhookEvent;
  data: RunStartedData;
}

export type RunState = "draft" | "queued" | "running" | "reviewing" | "done" | "stopped" | "failed" | "refused" | "cancelled" | "expired" | (string & {});

export type RunStatus = "draft" | "queued" | "running" | "done" | "needs_attention" | (string & {});

export interface RunVisitors {
  asked: number;
  reached_goal: number | null;
  gave_up: number | null;
  stopped: number | null;
  setup: VisitorSetup;
}

export interface Score {
  value: number;
  low: number;
  high: number;
  band: Band;
  /** "65 · 63 to 66 · Needs work" */
  text: string;
  previous: number | null;
  change: number | null;
  /** True: the score moved by no more than luck alone moves it (the change is within its range, or the two runs' ranges overlap), so say it is about the same, never up or down. */
  about_same: boolean;
  visits: number;
  parts: ScorePartView[];
}

export type ScorePart = "reaching_the_goal" | "how_the_visit_felt" | "issues_on_their_path" | "coming_back" | (string & {});

export interface ScorePartView {
  part: ScorePart;
  /** Null when the part is a range (`how_the_visit_felt`). */
  kept: number | null;
  kept_low: number;
  kept_high: number;
  most: number;
}

export interface ScreenSize {
  width: number;
  height: number;
}

export type Severity = "blocks_the_goal" | "serious" | "minor" | "worth_a_look" | (string & {});

export interface Share {
  url: string;
  audience: ShareAudience;
  /** How many people are invited (on zaer.ai). */
  invited: number;
  /** A time, as ISO 8601. */
  expires_at: string | null;
  expired: boolean;
  locale: Locale | null;
  /** A time, as ISO 8601. */
  created_at: string;
}

/** Who opens a share link. */
export type ShareAudience = "anyone" | "invited" | "team" | (string & {});

/** How long a share link works: 7 days, 30 days, or until the report is deleted. */
export type ShareExpiry = "7_days" | "30_days" | "report_deleted" | (string & {});

/** `invited` can be set, but people are invited on zaer.ai only: no route takes an email address. */
export interface ShareIn {
  audience: ShareAudience;
  expiry?: ShareExpiry | null;
  locale?: Locale | null;
}

export interface StartBody {
  /** The most you agree to pay. Under the real price: 409, nothing spent. */
  max_price_cents: number;
  /** Ignored unless the call comes through Zaer's MCP. Left out: false. */
  person_pressed?: boolean;
}

/** Where a caller's runs and checks start. */
export type StartPlace = "in_app" | "on_zaer" | "off" | (string & {});

export type StartedBy = "person" | "key" | "connection" | (string & {});

export interface Step {
  /** 1 first. */
  step: number;
  of: number;
  action: StepAction | null;
  outcome: StepOutcome;
  flags: StepFlag[];
  page: PageRef | null;
  /** (site) */
  thought: Thought | null;
  time_ms: number | null;
  pause_ms: number | null;
  answer: Answered | null;
  looks: Look[];
  feelings: Record<string, number> | null;
  screen: Picture | null;
  pointer?: Record<string, unknown> | null;
  typing?: Typed[];
  frames?: Picture[];
  target_moved?: Record<string, unknown> | null;
  maps?: MapRef[];
}

export type StepAction = "tap" | "double_tap" | "drag" | "select_text" | "type" | "scroll" | "pinch" | "select_option" | "upload" | "back" | "wait" | "dismiss_dialog" | "solve_captcha" | "abandon" | "hover" | "zoom" | (string & {});

export type StepFlag = "approximate" | "rescued" | "settled_by_timeout" | "off_domain" | "blank" | (string & {});

export interface StepList {
  items: Step[];
  next_cursor: string | null;
  of: number;
  /** The visit's player on zaer.ai, opened at the first step answered. */
  url: string;
}

export type StepOutcome = "unassisted" | "assisted" | "failed" | (string & {});

export interface StepText {
  step: number;
  text: string;
}

export type StoppedBy = "step_limit" | "time_limit" | "captcha" | "look_only" | (string & {});

export type StruggleKind = "gave_up" | "distrust" | "stuck" | "retried" | "hesitated" | (string & {});

export interface Struggled {
  hit: number;
  reached: number | null;
  text: string;
}

export interface SuggestedGoal {
  /** (site) */
  text: string;
  needs: GoalNeed[];
}

export type TeamRole = "owner" | "member" | "viewer" | (string & {});

export interface TeamSpending {
  members_may_spend: boolean;
  cap_cents: number | null;
  spent_cents: number;
}

/** What the browser measured, per device and page. */
export interface Technical {
  devices: (Record<string, unknown>)[];
}

export type TechnicalPart = "speed" | "weight" | "errors" | "security" | "accessibility" | "seo" | "images" | "fonts" | "contrast" | (string & {});

export type TextDirection = "ltr" | "rtl" | (string & {});

export interface Thought {
  saw: string;
  felt: string;
  clarity: Clarity;
  trust: Trust;
  language: string;
  saw_original: string | null;
  felt_original: string | null;
}

/** The visitor's traits as Zaer set them. A trait an older report didn't keep is null. */
export interface Traits {
  typing_skill: string | null;
  age_group: AgeGroup | null;
  motor: string | null;
  patience: string | null;
  familiarity: string | null;
  skepticism: string | null;
  urgency: string | null;
  vision: string | null;
  color_vision: string | null;
}

export type Trust = "distrusts" | "wary" | "fine" | "fully_trusts" | (string & {});

export interface Typed {
  text: string;
  secret: boolean;
  keys: (Record<string, unknown>)[];
  corrections: number;
  pauses: number;
  duration_ms: number;
}

/** A picture upload: `PUT` the file to `put_url` with `put_headers` once, then read it until `ready` or `refused`. */
export interface Upload {
  /** `upl_...` */
  id: string;
  state: UploadState;
  refusal: UploadRefusal | null;
  /** The one write link, for 15 minutes. Null once the file came. */
  put_url: string | null;
  put_headers: Record<string, string>;
  /** When the write link stops working. A time, as ISO 8601. */
  expires_at: string;
  file_name: string;
  type: PictureType;
  width: number | null;
  height: number | null;
  bytes: number | null;
  max_bytes: number;
  max_pixels: number;
}

export type UploadRefusal = "too_big" | "too_many_pixels" | "not_a_picture" | (string & {});

export type UploadState = "waiting" | "ready" | "refused" | (string & {});

export type Verdict = "right" | "wrong" | (string & {});

export interface VerdictIn {
  label: Verdict;
  note?: string | null;
}

export interface Viewer {
  description?: string | null;
  /** With `visitor_id`: one of your runs' visitors. */
  run_id?: string | null;
  visitor_id?: string | null;
}

/** One simulated visitor. `note`: "These feelings are a model's estimate, not a real person's." */
export interface Visitor {
  /** `vis_...` */
  id: string;
  url: string;
  name: string;
  name_ar: string | null;
  age: number;
  role: string;
  device: Device | null;
  languages: string[];
  gender: Gender | null;
  screen: ScreenSize | null;
  outcome: VisitorOutcome | null;
  stopped_by: StoppedBy | null;
  reason: string | null;
  parts_done: number;
  parts_total: number;
  counts_for_goal: boolean;
  steps: number;
  time_ms: number | null;
  backstory?: string | null;
  description?: string | null;
  traits?: Traits | null;
  goal_parts?: GoalPart[];
  feelings?: FeelingLine[];
  first_impression?: FirstImpression | null;
  most_frustrated?: StepText | null;
  rating?: number | null;
  would_return?: boolean | null;
  why_return?: string | null;
  interview?: Interview | null;
  issues: VisitorIssueRef[];
  key_moments: KeyMoment[];
  note: string;
}

export type VisitorChoice = "zaer" | "describe" | "each" | (string & {});

export interface VisitorFinishedData {
  run_id: string;
  visitor_id: string;
  outcome: VisitorOutcome;
  stopped_by: StoppedBy | null;
  done: number;
  asked: number;
}

export interface VisitorFinishedMessage {
  /** `evt_...` */
  id: string;
  /** A time, as ISO 8601. */
  created_at: string;
  type: WebhookEvent;
  data: VisitorFinishedData;
}

export interface VisitorIssueRef {
  id: string;
  title: string;
  severity: Severity;
  step: number;
}

export interface VisitorList {
  items: Visitor[];
  next_cursor: string | null;
}

export type VisitorOutcome = "reached" | "gave_up" | "stopped" | (string & {});

export interface VisitorProgress {
  /** `vis_...` once the visit started. */
  id: string | null;
  name: string;
  device: Device | null;
  state: VisitorState;
  steps: number;
  /** (site) */
  page: string | null;
  /** (site) */
  thought: string | null;
  patience_left: number | null;
  trust: number | null;
  elapsed_s: number | null;
  screen: Picture | null;
}

export interface VisitorSettings {
  name: string | null;
  description: string | null;
  age: AgeGroup | null;
  device: Device | null;
  languages: string[] | null;
  patience: Patience | null;
  familiarity: Familiarity | null;
  nationality: string | null;
}

/** One visitor as you set them; anything left out, Zaer fills. */
export interface VisitorSettingsBody {
  name?: string | null;
  description?: string | null;
  age?: AgeGroup | null;
  device?: Device | null;
  /** BCP-47 tags: ['ar', 'en']. */
  languages?: string[] | null;
  patience?: Patience | null;
  familiarity?: Familiarity | null;
  nationality?: string | null;
}

export interface VisitorSetup {
  count: number;
  phones: number;
  tablets: number;
  choose: VisitorChoice;
  description: string | null;
  each: VisitorSettings[];
}

export interface VisitorSetupBody {
  /** Left out: 10. */
  count?: number;
  /** Left out: 0. */
  phones?: number;
  /** Left out: 0. */
  tablets?: number;
  /** Left out: "zaer". */
  choose?: VisitorChoice;
  /** With `describe`. */
  description?: string | null;
  /** With `each`: the first visitors in turn. */
  each?: VisitorSettingsBody[];
}

export type VisitorState = "waiting" | "visiting" | "reached_goal" | "done" | "gave_up" | "retrying" | "failed" | "stopped" | "bot_check" | (string & {});

export interface WasThisRight {
  label: Verdict;
  /** A time, as ISO 8601. */
  marked_at: string;
}

export interface Webhook {
  /** `whk_...` */
  id: string;
  url: string;
  events: WebhookEvent[];
  state: WebhookState;
  /** `whsec_...`: only in the answer that made it. Keep it: it checks every message. */
  secret?: string | null;
  /** A time, as ISO 8601. */
  last_ok_at: string | null;
  /** A time, as ISO 8601. */
  failing_since: string | null;
  /** A time, as ISO 8601. */
  created_at: string;
}

export type WebhookEvent = "run.started" | "run.visitor_finished" | "run.finished" | "run.failed" | "run.money_returned" | "export.ready" | "issue.status_changed" | "picture_check.finished" | "live.alert_opened" | "live.issue_new" | "live.weekly_summary_ready" | (string & {});

export interface WebhookList {
  items: Webhook[];
  next_cursor: string | null;
}

/** A webhook: sending, or off (deleted by its key, or its address failed for 3 days). */
export type WebhookState = "on" | "off" | (string & {});

export interface WebhookTestData {
  webhook_id: string;
}

export interface WebhookTestMessage {
  /** `evt_...` */
  id: string;
  /** A time, as ISO 8601. */
  created_at: string;
  /** `webhook.test` */
  type: string;
  data: WebhookTestData;
}

export interface WhatHappened {
  kind: string;
  /** (site) */
  element: string | null;
  visitors: number;
  of: number;
  text: string;
}

export interface WhyItMatters {
  tag: string;
  label: string;
  text: string;
}

export interface Win {
  kind: WinKind;
  title: string;
  line: string;
  who: string;
  where: string;
  page_name: string;
  quote: WinQuote | null;
  keep: string;
  numbers: WinNumber[];
  issue_id: string | null;
  saw: WinSaw | null;
}

export type WinKind = "goal" | "trust" | "speed" | "clarity" | "attention" | (string & {});

export interface WinList {
  items: Win[];
  next_cursor: string | null;
}

export interface WinNumber {
  value: string;
  label: string;
}

export interface WinQuote {
  /** (site) */
  text: string;
  by: string;
  original: string | null;
}

export interface WinSaw {
  visitors: number;
  of: number;
  text: string | null;
}

/** What Zaer sends to a webhook. Look at its `type`: an event added later comes with a `type` not listed here. */
export type WebhookMessage =
  | (Omit<RunStartedMessage, "type"> & { type: "run.started" })
  | (Omit<VisitorFinishedMessage, "type"> & { type: "run.visitor_finished" })
  | (Omit<RunFinishedMessage, "type"> & { type: "run.finished" })
  | (Omit<RunFailedMessage, "type"> & { type: "run.failed" })
  | (Omit<MoneyReturnedMessage, "type"> & { type: "run.money_returned" })
  | (Omit<ExportReadyMessage, "type"> & { type: "export.ready" })
  | (Omit<IssueStatusChangedMessage, "type"> & { type: "issue.status_changed" })
  | (Omit<PictureCheckFinishedMessage, "type"> & { type: "picture_check.finished" })
  | (Omit<LiveMessage, "type"> & { type: "live.alert_opened" })
  | (Omit<LiveMessage, "type"> & { type: "live.issue_new" })
  | (Omit<LiveMessage, "type"> & { type: "live.weekly_summary_ready" })
  | (Omit<WebhookTestMessage, "type"> & { type: "webhook.test" });
