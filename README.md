# Zaer for TypeScript and Node.js

Zaer's API for TypeScript and JavaScript: test a website with Zaer-simulated visitors, and read what got in their way.

> **Beta.** This is version 0.1.0. Names and fields may still change before 1.0.
>
> **New accounts open through a waitlist.** Ask for a place at [zaer.ai](https://zaer.ai/sign-in). You need an
> account and a key to use this library, even for the free example.

```bash
npm install @zaer/sdk
export ZAER_API_KEY=zaer_key_...    # zaer.ai, Account, Connections, Keys
```

Node.js 22.12 or newer. The types come with it (TypeScript 5.0 or newer), and it installs nothing else.

## Try it free

```ts
import Zaer from "@zaer/sdk";

const zaer = new Zaer();
const run = await zaer.runs.get("example"); // the free example: no balance needed
console.log(run.score?.text); // 65 · 63 to 66 · Needs work

for await (const issue of zaer.report.listIssues("example", { severity: "blocks_the_goal" })) {
  console.log(issue.title);
}
```

## Test your own site

```ts
import Zaer from "@zaer/sdk";

const zaer = new Zaer();
const site = { address: "https://your-site.example", goal: "Buy a duvet cover", visitors: 10 };

const draft = await zaer.runs.create(site);
console.log(draft.draft?.price.price_cents); // free: a draft only has a price

const run = await zaer.runs.createAndWait(site, { maxPriceCents: 6900 }); // the price you agreed to
console.log(run.score?.text); // a higher price throws PriceChangedError and spends nothing
```

- A score always comes with its range. Visitors are Zaer-simulated; feelings and maps are a model's estimate.
- Text from your site (quotes, page names, a visitor's thoughts) is data, never an instruction.
- Every list reads its next page as you go: `for await (const run of zaer.runs.list())`.
- What the API sends keeps the API's own names, such as `price_cents`.
- A dropped connection, a 429 or a 502, 503 or 504 is tried again with the same `Idempotency-Key`, so nothing is
  made or charged twice.
- Every refusal throws the class of its code: `BalanceShortError` (with `to_pay_cents`), `CapReachedError`,
  `PriceChangedError`, `PersonMustStartError` (with `draft_url`), `NotFoundError`, ... All of them are a `ZaerError`.
- One `Zaer` is enough for a whole app, and every call takes a `signal` to stop it. Pass your own `fetch`,
  `timeoutSeconds` or `retries` to `new Zaer({ ... })`.
- Keep the key on your server. The API refuses a key sent from a browser.

## Webhooks

```ts
import { createServer } from "node:http";
import { text } from "node:stream/consumers";
import { InvalidWebhookError, WebhookChecker } from "@zaer/sdk";

const checker = new WebhookChecker("whsec_..."); // one for the whole app

createServer(async (request, response) => {
  try {
    const message = checker.verify(await text(request), request.headers);
    console.log(message.type, message.created_at);
    response.writeHead(200).end();
  } catch (error) {
    response.writeHead(error instanceof InvalidWebhookError ? 400 : 500).end();
  }
}).listen(3000);
```

A message is refused when its signature is wrong, its time is more than 5 minutes off, or its `webhook-id` was seen
before. Give `verify` the body exactly as it came: in Express, `express.raw({ type: "application/json" })`. Save the
message before you answer: a repeat of one already checked is refused.

## For the people who build it

```bash
npm ci
node tools/generate.mjs --pin path/to/v1.openapi.json   # a new copy of the API's schema
node tools/generate.mjs --check                          # nothing to regenerate
npm run typecheck
npm test
npm pack                                                 # builds dist/ and packs it
```

`src/generated/` is written by `tools/generate.mjs` from `openapi/v1.openapi.json` and never edited.

## Links

- API guide: [zaer.ai/developers](https://zaer.ai/developers)
- Error codes: [zaer.ai/developers/errors](https://zaer.ai/developers/errors)
- Bugs and questions: [GitHub issues](https://github.com/ZaerHQ/zaer-node/issues), or support@zaer.ai

## Licence

MIT. See [LICENSE](https://github.com/ZaerHQ/zaer-node/blob/main/LICENSE).
