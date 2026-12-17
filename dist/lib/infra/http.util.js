"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var http_util_exports = {};
__export(http_util_exports, {
  fetchJson: () => fetchJson,
  fetchRaw: () => fetchRaw
});
module.exports = __toCommonJS(http_util_exports);
var import_constants = require("../../config/constants.js");
var import_errors = require("../../core/errors.js");
var import_serviceHealth = require("./serviceHealth.util.js");
function withQuery(url, query) {
  if (!query) return url;
  const target = new URL(url);
  for (const [key, value] of Object.entries(query)) {
    if (value !== void 0) target.searchParams.set(key, String(value));
  }
  return target.toString();
}
async function fetchRaw(service, url, options = {}) {
  const started = Date.now();
  const settle = (ok) => {
    if (options.recorded !== false) (0, import_serviceHealth.recordOutcome)(service, { ok, at: Date.now(), latencyMs: Date.now() - started });
  };
  try {
    const response = await fetch(withQuery(url, options.query), {
      method: options.method ?? "GET",
      ...options.headers !== void 0 ? { headers: options.headers } : {},
      ...options.body !== void 0 ? { body: options.body } : {},
      signal: AbortSignal.timeout(options.timeoutMs ?? import_constants.LIMITS.externalApiTimeoutMs)
    });
    settle(response.status < 500);
    if (!response.ok) {
      throw new import_errors.ServiceError(service, new Error(`HTTP ${response.status} from ${url}`), response.status);
    }
    return response;
  } catch (error) {
    if (error instanceof import_errors.ServiceError) throw error;
    settle(false);
    throw new import_errors.ServiceError(service, error);
  }
}
async function fetchJson(service, url, schema, options = {}) {
  const response = await fetchRaw(service, url, options);
  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    throw new import_errors.ServiceError(service, error);
  }
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new import_errors.ServiceError(service, new Error(`Unexpected response shape: ${parsed.error.message}`));
  }
  return parsed.data;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  fetchJson,
  fetchRaw
});
//# sourceMappingURL=http.util.js.map