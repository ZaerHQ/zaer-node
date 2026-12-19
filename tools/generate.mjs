// The library's generated half, from the pinned copy of the API's schema (`openapi/v1.openapi.json`):
//
//   node tools/generate.mjs --pin <path to v1.openapi.json>   take a new copy of the API's schema, then write
//   node tools/generate.mjs                                    write src/generated
//   node tools/generate.mjs --check                            fail when a file differs from what it would write
//
// `models.ts` holds a type per object and word list, `problems.ts` an error class per problem code,
// `codes.ts` which class a code is.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCHEMA = path.join(ROOT, "openapi", "v1.openapi.json");
const OUT = path.join(ROOT, "src", "generated");
const HEADER = "// Written by tools/generate.mjs from the pinned schema: change that, then run it.\n";
const PROBLEM_BASE = new Set(["type", "title", "status", "code", "detail", "request_id"]);

const pascal = (name) => name.split(/[^A-Za-z0-9]+/).map((part) => part.slice(0, 1).toUpperCase() + part.slice(1)).join("");
const nameOf = (spec) => spec.$ref.split("/").at(-1);
// `form_error` is FormError, `cap_reached` is CapReachedError.
const errorOf = (code) => pascal(code).replace(/(Error)?$/, "Error").replace(/ErrorError$/, "Error");

function typeOf(spec) {
  if (spec.$ref) return nameOf(spec);
  if (spec.anyOf) return [...new Set(spec.anyOf.map(typeOf))].join(" | ");
  switch (spec.type) {
    case "array": {
      const item = typeOf(spec.items ?? {});
      return item.includes(" ") ? `(${item})[]` : `${item}[]`;
    }
    case "object":
      return `Record<string, ${typeof spec.additionalProperties === "object" ? typeOf(spec.additionalProperties) : "unknown"}>`;
    case "integer":
    case "number":
      return "number";
    case "string":
    case "boolean":
    case "null":
      return spec.type;
    default:
      return "unknown";
  }
}

// A field's comment: its own words, its format when the type can't say it, and what leaving it out means.
function comment(spec, indent, isAsked = false) {
  const formats = { "date-time": "A time, as ISO 8601.", date: "A day: YYYY-MM-DD." };
  const format = [spec, ...(spec.anyOf ?? [])].map((one) => formats[one.format]).find(Boolean);
  const left = isAsked && spec.default !== undefined && spec.default !== null ? `Left out: ${JSON.stringify(spec.default)}.` : "";
  const words = [(spec.description ?? "").split(/\s+/).join(" ").trim(), format, left].filter(Boolean).join(" ");
  return words ? `${indent}/** ${words.replaceAll("*/", "* /")} */\n` : "";
}

function model(name, schema, isAsked) {
  const required = new Set(schema.required ?? []);
  const fields = Object.entries(schema.properties ?? {}).map(([field, spec]) => {
    // An answer always holds a field that has a default; a request may leave it out.
    const isSure = required.has(field) || (!isAsked && spec.default !== undefined && spec.default !== null);
    return `${comment(spec, "  ", isAsked)}  ${field}${isSure ? "" : "?"}: ${typeOf(spec)};`;
  });
  return `${comment(schema, "")}export interface ${name} {\n${fields.join("\n")}\n}`;
}

// A word the API adds later still fits, and the known ones are still offered as you type.
const wordList = (name, schema) => `${comment(schema, "")}export type ${name} = ${schema.enum.map((word) => JSON.stringify(word)).join(" | ")} | (string & {});`;

// The types a request's body is made of, however deep.
function asked(api) {
  const found = new Set();
  const walk = (value) => {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== "object") return;
    if (typeof value.$ref === "string") {
      const name = nameOf(value);
      if (!found.has(name)) {
        found.add(name);
        walk(api.components.schemas[name]);
      }
    }
    Object.values(value).forEach(walk);
  };
  for (const item of Object.values(api.paths)) for (const operation of Object.values(item)) walk(operation.requestBody);
  return found;
}

// A message per webhook event, told apart by its `type`.
function messages(api) {
  const all = Object.entries(api.webhooks).map(([event, item]) => {
    const name = nameOf(item.post.requestBody.content["application/json"].schema);
    return `  | (Omit<${name}, "type"> & { type: ${JSON.stringify(event)} })`;
  });
  return `/** What Zaer sends to a webhook. Look at its \`type\`: an event added later comes with a \`type\` not listed here. */\nexport type WebhookMessage =\n${all.join("\n")};`;
}

function problems(schemas) {
  const codes = schemas.ProblemCode.enum.map((code) => ({ code, name: errorOf(code), schema: schemas[`${pascal(code)}Problem`] ?? {} }));
  const used = new Set();
  const classes = codes.map(({ code, name, schema }) => {
    const own = Object.entries(schema.properties ?? {}).filter(([field]) => !PROBLEM_BASE.has(field));
    const fields = own.map(([field, spec]) => {
      for (const word of typeOf(spec).match(/[A-Z]\w+/g) ?? []) used.add(word);
      return `${comment(spec, "  ")}  readonly ${field} = this.field<${typeOf(spec)}>("${field}");`;
    });
    const words = comment({ description: schema.description ?? code.replaceAll("_", " ") }, "");
    return `${words}export class ${name} extends ZaerError {\n  override name = "${name}";\n${fields.length ? `${fields.join("\n")}\n` : ""}}`;
  });
  const table = codes.map(({ code, name }) => `  ${code}: problems.${name},`).join("\n");
  const imports = used.size ? `import type { ${[...used].sort().join(", ")} } from "./models.ts";\n` : "";
  return {
    "problems.ts": `${HEADER}import { ZaerError } from "../errors.ts";\n${imports}\n${classes.join("\n\n")}\n`,
    "codes.ts": `${HEADER}import type { ZaerError } from "../errors.ts";\nimport * as problems from "./problems.ts";\n\nexport const BY_CODE: Record<string, typeof ZaerError | undefined> = {\n${table}\n};\n`,
  };
}

function files() {
  const api = JSON.parse(readFileSync(SCHEMA, "utf8"));
  const schemas = api.components.schemas;
  // A problem code's own shape becomes an error (problems.ts), so it is no model.
  const refusals = new Set(["Problem", ...schemas.ProblemCode.enum.map((code) => `${pascal(code)}Problem`)]);
  const requests = asked(api);
  const models = Object.keys(schemas).filter((name) => !refusals.has(name)).sort();
  const types = models.map((name) => (schemas[name].enum ? wordList(name, schemas[name]) : model(name, schemas[name], requests.has(name))));
  return { "models.ts": `${HEADER}\n${[...types, messages(api)].join("\n\n")}\n`, ...problems(schemas) };
}

const [flag, source] = process.argv.slice(2);
if (flag === "--pin") writeFileSync(SCHEMA, `${JSON.stringify(JSON.parse(readFileSync(source, "utf8")), null, 1)}\n`);
mkdirSync(OUT, { recursive: true });
const stale = [];
for (const [name, text] of Object.entries(files())) {
  const file = path.join(OUT, name);
  if (flag !== "--check") writeFileSync(file, text);
  else if (readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== text) stale.push(name);
}
if (stale.length) {
  console.error(`Out of date: ${stale.join(", ")}. Run npm run generate.`);
  process.exit(1);
}
