import type { Limits, Me, Prices, Product } from "./generated/models.ts";
import type { CallOptions, Http } from "./http.ts";

/** Who the key is, the prices, the limits and the team's products. */
export class Account {
  readonly #http: Http;

  constructor(http: Http) {
    this.#http = http;
  }

  /** Who the key is: the person, the team, its permissions and cap, the balance, the parts that are on. */
  async me(options?: CallOptions): Promise<Me> {
    return this.#http.get("/v1/me", {}, options);
  }

  /** What runs and checks cost. */
  async prices(options?: CallOptions): Promise<Prices> {
    return this.#http.get("/v1/prices", {}, options);
  }

  /** How many calls a key may make. */
  async limits(options?: CallOptions): Promise<Limits> {
    return this.#http.get("/v1/limits", {}, options);
  }

  /** The team's products: runs on them can do everything; on others visitors only look. */
  listProducts(options?: CallOptions): AsyncGenerator<Product, void, undefined> {
    return this.#http.list("/v1/team/products", {}, options);
  }
}
