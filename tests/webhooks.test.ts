import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { InvalidWebhookError, WebhookChecker } from "../src/index.ts";
import { data } from "./fake-api.ts";

// Signed by the Standard Webhooks library for Python.
const saved = data("webhook") as Record<"secret" | "id" | "timestamp" | "signature" | "body", string>;
const headers = { "webhook-id": saved.id, "webhook-timestamp": saved.timestamp, "webhook-signature": saved.signature };
const at = (minutes: number) => mock.timers.setTime(Number(saved.timestamp) * 1000 + minutes * 60_000);

beforeEach(() => {
  mock.timers.reset();
  mock.timers.enable({ apis: ["Date"] });
  at(0);
});

test("a fresh message checks out once, and its repeat is refused", () => {
  const checker = new WebhookChecker(saved.secret);
  const message = checker.verify(saved.body, headers);
  assert.equal(message.id, "evt_1");
  assert.ok(message.type === "run.finished");
  assert.equal(message.data.run_id, "run_1");
  assert.throws(() => checker.verify(saved.body, headers), /Seen before/);
});

test("headers come as Node's, as a Headers, or from a function; a body as text or bytes", () => {
  const given = [headers, new Headers(headers), { "Webhook-Id": saved.id, "Webhook-Timestamp": saved.timestamp, "Webhook-Signature": [saved.signature] }];
  for (const one of given) new WebhookChecker(saved.secret).verify(Buffer.from(saved.body), one);
  new WebhookChecker(saved.secret).verify(saved.body, (name) => new Headers(headers).get(name));
});

for (const minutes of [6, -6]) {
  test(`a message ${minutes} minutes off is refused`, () => {
    at(minutes);
    assert.throws(() => new WebhookChecker(saved.secret).verify(saved.body, headers), /5 minutes/);
  });
}

test("a changed body, a wrong secret and a missing header are refused", () => {
  const checker = new WebhookChecker(saved.secret);
  assert.throws(() => checker.verify(`${saved.body} `, headers), InvalidWebhookError);
  const other = new WebhookChecker(`whsec_${Buffer.alloc(32).toString("base64")}`);
  assert.throws(() => other.verify(saved.body, headers), InvalidWebhookError);
  assert.throws(() => checker.verify(saved.body, { ...headers, "webhook-signature": undefined }), /missing/);
  checker.verify(saved.body, headers); // a refused message doesn't use up its id
});

test("one right signature among several is enough", () => {
  new WebhookChecker(saved.secret).verify(saved.body, { ...headers, "webhook-signature": `v1,AAAA v2,x ${saved.signature}` });
});

for (const secret of ["", "whsec_", "not base64!"]) {
  test(`the secret "${secret}" is refused`, () => assert.throws(() => new WebhookChecker(secret), TypeError));
}
