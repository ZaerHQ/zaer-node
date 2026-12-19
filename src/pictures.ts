import type { DesignCheckBody, NewCheckBody, NewUploadBody, PictureCheck, Run, Upload } from "./generated/models.ts";
import type { CallOptions, Http } from "./http.ts";
import { idOf } from "./routes.ts";

/** Checks of one picture or a design. */
export class Pictures {
  readonly #http: Http;

  constructor(http: Http) {
    this.#http = http;
  }

  /** A place to send one picture: then `send` it, and read `getUpload` until it is ready. */
  async createUpload(upload: NewUploadBody, options?: CallOptions): Promise<Upload> {
    return this.#http.send("POST", "/v1/uploads", { ...options, body: upload, idempotent: true });
  }

  /** Sends the picture to the upload's own link. Your key is never sent there. */
  async send(upload: Upload, picture: Uint8Array | Blob, options?: CallOptions): Promise<void> {
    if (!upload.put_url) throw new TypeError("This upload already has its picture.");
    return this.#http.putFile(upload.put_url, upload.put_headers, picture, options);
  }

  async getUpload(uploadId: string, options?: CallOptions): Promise<Upload> {
    return this.#http.get(`/v1/uploads/${idOf(uploadId)}`, {}, options);
  }

  /** Checks one picture. It may spend money: set `max_price_cents` to the price you agreed to. */
  async check(check: NewCheckBody, options?: CallOptions): Promise<PictureCheck> {
    return this.#http.send("POST", "/v1/pictures/checks", { ...options, body: check, idempotent: true });
  }

  async getCheck(checkId: string, options?: CallOptions): Promise<PictureCheck> {
    return this.#http.get(`/v1/pictures/checks/${idOf(checkId)}`, {}, options);
  }

  /** Tests a design before it is built: its screens and the links between them. This spends money, `max_price_cents` at most. */
  async checkDesign(design: DesignCheckBody, options?: CallOptions): Promise<Run> {
    return this.#http.send("POST", "/v1/design-checks", { ...options, body: design, idempotent: true });
  }
}
