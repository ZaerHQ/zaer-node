import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { beforeEach, mock, test } from "node:test";
import { inspect } from "node:util";
import { NotFoundError, Zaer, ZaerConnectionError, type Upload } from "../src/index.ts";
import { VERSION } from "../src/version.ts";
import { answer, data, FakeApi, refuse } from "./fake-api.ts";

const SITE = "https://your-site.example/";
let fake: FakeApi;
/** The waits between tries. Nothing really waits here. */
let waits: number[];

beforeEach(() => {
  fake = new FakeApi();
  waits = [];
  mock.restoreAll();
  mock.method(globalThis, "setTimeout", (done: () => void, ms: number) => {
    waits.push(ms);
    queueMicrotask(done);
    return 0;
  });
});

test("the README's first sample prints the score line", async () => {
  const zaer = fake.client();
  const run = await zaer.runs.get("example");
  const titles: string[] = [];
  for await (const issue of zaer.report.listIssues("example", { severity: "blocks_the_goal" })) titles.push(issue.title);

  assert.equal(run.score?.text, "65 · 63 to 66 · Needs work");
  assert.equal(run.state, "done");
  assert.match(titles[0] ?? "", /^When a payment fails/);
  const last = fake.sent.at(-1);
  assert.equal(last?.url.href, "https://api.test/v1/example/issues?severity=blocks_the_goal");
  assert.equal(last?.headers.get("authorization"), "Bearer zaer_key_test");
  assert.equal(last?.headers.get("user-agent"), `zaer-node/${VERSION}`);
});

test("the version sent is the package's", () => {
  assert.equal(JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version, VERSION);
});

test("a list walks every page", async () => {
  const runs = await Array.fromAsync(fake.client().runs.list());
  assert.deepEqual(runs.map((run) => run.id), ["run_0", "run_1", "run_2"]);
});

test("a word the API adds later is kept", async () => {
  fake.first = () => answer(200, { ...data("example_run"), state: "a_later_state" });
  assert.equal((await fake.client().runs.get("example")).state, "a_later_state");
});

test("a change sends only the fields set, and visitors can be a number", async () => {
  const zaer = fake.client();
  const draft = await zaer.runs.create({ address: SITE, goal: "Buy", visitors: 12 });
  await zaer.runs.change(draft.id, { goal: "Buy a duvet cover" });
  assert.equal(fake.sent[0]?.body, JSON.stringify({ address: SITE, goal: "Buy", visitors: { count: 12 } }));
  assert.equal(fake.sent[1]?.body, '{"goal":"Buy a duvet cover"}');
  assert.equal(fake.sent[1]?.method, "PATCH");
});

test("createAndWait makes a draft, starts it once and waits to the end", async () => {
  const run = await fake.client().runs.createAndWait({ address: SITE, goal: "Buy a duvet cover" }, { maxPriceCents: 6900 });
  assert.equal(run.state, "done");
  assert.deepEqual([...fake.charges.values()], [1]);
  assert.deepEqual(fake.calls.filter((call) => call.endsWith("/start")), [`POST /v1/runs/${run.id}/start`]);
});

test("a wait that runs out gives the run as it is", async () => {
  const zaer = fake.client();
  const draft = await zaer.runs.create({ address: SITE, goal: "Buy" });
  assert.equal((await zaer.runs.wait(draft.id, { timeoutSeconds: 0 })).state, "draft");
});

test("a held read asks for 50 seconds at most", async () => {
  await fake.client().runs.get("example", { waitSeconds: 120 });
  assert.equal(fake.sent[0]?.url.search, "?wait=50");
});

test("a dropped start is tried again and charged once", async () => {
  const zaer = fake.client();
  const draft = await zaer.runs.create({ address: SITE, goal: "Buy" });
  fake.dropNextStart = true;
  assert.equal((await zaer.runs.start(draft.id, { maxPriceCents: 6900 })).state, "running");
  assert.equal(fake.charges.get(draft.id), 1);
  assert.equal(fake.calls.filter((call) => call.endsWith("/start")).length, 2);
});

test("a dropped create sends the same key and makes one draft", async () => {
  fake.dropNextCreate = true;
  const draft = await fake.client().runs.create({ address: SITE, goal: "Buy" });
  assert.deepEqual([...fake.runs.keys()], [draft.id]);
  const [one, two] = fake.sent.map((sent) => sent.headers.get("idempotency-key"));
  assert.equal(fake.sent.length, 2);
  assert.ok(one);
  assert.equal(one, two);
});

for (const status of [429, 502, 503, 504]) {
  test(`a ${status} is tried again after the time it names`, async () => {
    fake.first = () => (fake.sent.length > 1 ? undefined : refuse(status, "too_many_calls", {}, { "retry-after": "7" }));
    assert.equal((await fake.client().runs.get("example")).id, "example");
    assert.deepEqual(waits, [7000]);
  });
}

test("a Retry-After can be a date, and a minute is the longest wait", async () => {
  const later = new Date(Date.now() + 3_600_000).toUTCString();
  fake.first = () => (fake.sent.length > 1 ? undefined : refuse(429, "too_many_calls", {}, { "retry-after": later }));
  await fake.client().runs.get("example");
  assert.deepEqual(waits, [60_000]);
});

test("after the retries, a connection error that says why", async () => {
  fake.first = () => {
    throw new TypeError("fetch failed", { cause: Object.assign(new Error("down"), { code: "ECONNREFUSED" }) });
  };
  await assert.rejects(fake.client().runs.get("example"), (error) => error instanceof ZaerConnectionError && /ECONNREFUSED/.test(error.message));
  assert.deepEqual(waits, [500, 1000]);
  assert.equal(fake.sent.length, 3);
});

test("a try past its time is tried again", async () => {
  fake.first = (_, signal) =>
    fake.sent.length > 1 ? undefined : new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
  // The limit's own timer doesn't keep Node running; this one does.
  const awake = setInterval(() => {}, 1000);
  try {
    assert.equal((await fake.client({ timeoutSeconds: 0.02 }).runs.get("example")).id, "example");
  } finally {
    clearInterval(awake);
  }
  assert.equal(fake.sent.length, 2);
});

test("a caller who stops the call is not retried", async () => {
  const stop = new AbortController();
  fake.first = (_, signal) => {
    stop.abort();
    throw signal.reason;
  };
  await assert.rejects(fake.client().runs.get("example", { signal: stop.signal }), { name: "AbortError" });
  assert.equal(fake.sent.length, 1);
});

test("a picture goes to its link without the key", async () => {
  fake.first = () => new Response(null, { status: 201 });
  const upload = { put_url: "https://store.test/one?sig=x", put_headers: { "x-ms-blob-type": "BlockBlob", "Content-Type": "image/png" } };
  await fake.client().pictures.send(upload as unknown as Upload, new Uint8Array([1, 2, 3]));
  const [sent] = fake.sent;
  assert.equal(sent?.url.href, upload.put_url);
  assert.deepEqual([...(sent?.headers ?? [])], [["content-type", "image/png"], ["x-ms-blob-type", "BlockBlob"]]);
});

test("an id never reaches another address", async () => {
  const zaer = fake.client();
  await assert.rejects(zaer.runs.get("../me?x=1"), NotFoundError);
  assert.deepEqual(fake.calls, ["GET /v1/runs/..%2Fme%3Fx%3D1"]);
  for (const id of ["", " ", ".", ".."]) await assert.rejects(zaer.runs.get(id), TypeError);
  assert.equal(fake.sent.length, 1);
});

test("the key comes from the environment or is asked for, and is never printed", () => {
  const before = process.env["ZAER_API_KEY"];
  try {
    delete process.env["ZAER_API_KEY"];
    assert.throws(() => new Zaer(), /ZAER_API_KEY/);
    assert.throws(() => new Zaer({ apiKey: "zaer_key_se\ncret" }), (error: Error) => !error.message.includes("se"+"\n"));
    process.env["ZAER_API_KEY"] = "zaer_key_env";
    assert.doesNotMatch(inspect(new Zaer(), { depth: 9, showHidden: true }), /zaer_key_env/);
  } finally {
    if (before === undefined) delete process.env["ZAER_API_KEY"];
    else process.env["ZAER_API_KEY"] = before;
  }
});
