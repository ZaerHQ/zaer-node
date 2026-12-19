import { createHmac, timingSafeEqual } from "node:crypto";
import type { WebhookMessage } from "./generated/models.ts";

const PREFIX = "whsec_";
const TOLERANCE_S = 5 * 60;
const SEEN_MOST = 10_000;
const BASE64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

/** A request's headers: Node's `request.headers`, a `Headers`, or a function that gives a header by its name. */
export type WebhookHeaders = Headers | Record<string, string | string[] | undefined> | ((name: string) => string | null | undefined);

/** A wrong signature, a time more than 5 minutes off, or a message seen before. */
export class InvalidWebhookError extends Error {
  override name = "InvalidWebhookError";
}

/**
 * Checks the webhooks Zaer sends (Standard Webhooks): the signature with your `whsec_...` secret, a time at most 5
 * minutes off, and each message once. Keep one checker for the whole app.
 *
 * ```ts
 * const message = checker.verify(body, request.headers); // throws InvalidWebhookError
 * ```
 */
export class WebhookChecker {
  readonly #secret: Buffer;
  // A Set keeps the order its values came in.
  readonly #seen = new Set<string>();

  /** @param secret The webhook's secret, `whsec_...`. */
  constructor(secret: string) {
    const given = (secret ?? "").trim();
    const text = given.startsWith(PREFIX) ? given.slice(PREFIX.length) : given;
    // An empty secret would let anyone sign.
    if (!text) throw new TypeError("A webhook's secret is needed: whsec_...");
    if (!BASE64.test(text)) throw new TypeError("This isn't a webhook's secret: it looks like whsec_...");
    this.#secret = Buffer.from(text, "base64");
  }

  /**
   * The message, once its signature and time check out and its id is new.
   *
   * @param body The request's body exactly as it came, before any JSON reading.
   * @throws InvalidWebhookError
   */
  verify(body: string | Uint8Array, headers: WebhookHeaders): WebhookMessage {
    const id = headerOf(headers, "webhook-id");
    const time = headerOf(headers, "webhook-timestamp");
    const signatures = headerOf(headers, "webhook-signature");
    if (!id || !time || !signatures) throw new InvalidWebhookError("A webhook header is missing.");
    if (!/^\d+$/.test(time)) throw new InvalidWebhookError("The message's time can't be read.");
    if (Math.abs(Date.now() / 1000 - Number(time)) > TOLERANCE_S) throw new InvalidWebhookError("The message's time is more than 5 minutes off.");
    if (!this.#isSigned(body, `${id}.${time}.`, signatures)) throw new InvalidWebhookError("The signature is wrong.");
    const message = read(body);
    this.#remember(id);
    return message;
  }

  #isSigned(body: string | Uint8Array, start: string, signatures: string): boolean {
    const ours = createHmac("sha256", this.#secret).update(start).update(body).digest();
    // While a secret is being changed a message carries one signature for each.
    return signatures.split(" ").some((one) => {
      if (!one.startsWith("v1,")) return false;
      const theirs = Buffer.from(one.slice(3), "base64");
      return theirs.length === ours.length && timingSafeEqual(ours, theirs);
    });
  }

  #remember(id: string): void {
    if (this.#seen.has(id)) throw new InvalidWebhookError(`Seen before: ${id}.`);
    this.#seen.add(id);
    const [oldest] = this.#seen;
    if (this.#seen.size > SEEN_MOST && oldest !== undefined) this.#seen.delete(oldest);
  }
}

function headerOf(headers: WebhookHeaders, name: string): string | undefined {
  if (typeof headers === "function") return headers(name) ?? undefined;
  if (headers instanceof Headers) return headers.get(name) ?? undefined;
  const key = Object.keys(headers).find((one) => one.toLowerCase() === name);
  const value = key === undefined ? undefined : headers[key];
  return Array.isArray(value) ? value[0] : value;
}

function read(body: string | Uint8Array): WebhookMessage {
  let message: unknown;
  try {
    message = JSON.parse(typeof body === "string" ? body : new TextDecoder().decode(body));
  } catch (cause) {
    throw new InvalidWebhookError("The message isn't JSON.", { cause });
  }
  if (typeof message !== "object" || message === null) throw new InvalidWebhookError("The message is empty.");
  return message as WebhookMessage;
}
