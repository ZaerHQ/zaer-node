import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { BalanceShortError, NotFoundError, PriceChangedError, ServerError, ZaerError } from "../src/index.ts";
import { FakeApi, refuse } from "./fake-api.ts";

const SITE = "https://your-site.example/";
let fake: FakeApi;
beforeEach(() => {
  fake = new FakeApi();
});

/** The error a call ends with. */
const refused = (call: Promise<unknown>): Promise<unknown> => call.then(() => assert.fail("not refused"), (error: unknown) => error);

test("a short balance says what is left to pay", async () => {
  const zaer = fake.client();
  const draft = await zaer.runs.create({ address: SITE, goal: "Buy" });
  fake.balanceCents = 2000;
  const error = await refused(zaer.runs.start(draft.id, { maxPriceCents: 6900 }));
  assert.ok(error instanceof BalanceShortError);
  assert.equal(error.to_pay_cents, 4900);
  assert.deepEqual([error.status, error.code, error.requestId, error.name], [402, "balance_short", "req_test", "BalanceShortError"]);
  assert.equal(error.message, "402 balance_short: balance_short detail");
  assert.equal(fake.charges.size, 0);
});

test("a higher price spends nothing", async () => {
  const error = await refused(fake.client().runs.createAndWait({ address: SITE, goal: "Buy" }, { maxPriceCents: 100 }));
  assert.ok(error instanceof PriceChangedError);
  assert.equal(error.price_cents, 6900);
  assert.equal(fake.charges.size, 0);
});

test("an unknown id is not found", async () => {
  await assert.rejects(fake.client().runs.get("run_unknown"), NotFoundError);
});

for (const code of ["a_later_code", "constructor"]) {
  test(`the code ${code}, which has no class, is a plain ZaerError`, async () => {
    fake.first = () => refuse(409, code);
    const error = await refused(fake.client().runs.get("example"));
    assert.ok(error instanceof ZaerError);
    assert.equal(error.constructor, ZaerError);
    assert.equal(error.code, code);
  });
}

test("a page in place of JSON is a server error", async () => {
  fake.first = () => new Response("<html>", { status: 500 });
  await assert.rejects(fake.client().runs.get("example"), ServerError);
});
