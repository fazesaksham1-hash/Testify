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
var shardlensReader_util_exports = {};
__export(shardlensReader_util_exports, {
  ALL_ROWS: () => ALL_ROWS,
  AnalyticsUnavailable: () => AnalyticsUnavailable,
  FAILED_OUTCOMES: () => FAILED_OUTCOMES,
  ShardlensReader: () => ShardlensReader,
  askFor: () => askFor,
  collectorOrigin: () => collectorOrigin,
  commandStep: () => commandStep,
  dailySeries: () => dailySeries,
  eventProps: () => eventProps,
  problemOf: () => problemOf,
  rangeOf: () => rangeOf,
  readerFor: () => readerFor,
  serverFilter: () => serverFilter,
  windowDays: () => windowDays
});
module.exports = __toCommonJS(shardlensReader_util_exports);
var import_client = require("@shardlens/client");
var import_constants = require("../../config/constants.js");
var import_shardlensAnswers = require("./shardlensAnswers.util.js");
var import_timedCache = require("../infra/timedCache.util.js");
const CACHE_MS = import_constants.MINUTE_MS;
const MAX_CACHED = 200;
const LOOPBACK = /* @__PURE__ */ new Set(["localhost", "127.0.0.1", "[::1]"]);
function collectorOrigin(value) {
  if (value === void 0 || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.username !== "" || url.password !== "") return null;
  const safe = url.protocol === "https:" || url.protocol === "http:" && LOOPBACK.has(url.hostname);
  return safe ? url.origin : null;
}
class AnalyticsUnavailable extends Error {
  constructor(problem) {
    super(`Shardlens analytics are unavailable: ${problem}`);
    this.problem = problem;
    this.name = "AnalyticsUnavailable";
  }
  problem;
}
function rangeOf(days, now = Date.now()) {
  const today = Math.floor(now / import_constants.DAY_MS) * import_constants.DAY_MS;
  const to = Math.ceil((now + 1) / import_constants.MINUTE_MS) * import_constants.MINUTE_MS;
  return { from: new Date(today - (days - 1) * import_constants.DAY_MS).toISOString(), to: new Date(to).toISOString() };
}
function windowDays(days, now = Date.now()) {
  return Array.from(
    { length: days },
    (_, index) => new Date(now - (days - 1 - index) * import_constants.DAY_MS).toISOString().slice(0, 10)
  );
}
const ALL_ROWS = 500;
const FAILED_OUTCOMES = ["error", "timeout", "no_response"];
const dailySeries = (metric, extra = {}) => ({
  kind: "series",
  metric,
  interval: "day",
  timezone: "UTC",
  ...extra
});
const eventProps = (name, prop) => ({
  kind: "eventProps",
  name,
  prop
});
const serverFilter = (guildId) => [{ field: "guild", op: "eq", value: guildId }];
const commandStep = (name) => ({ type: "command", name });
function problemOf(error) {
  if (error.code === "invalid_options") return "off";
  if (error.code === "audit_mode_off") return "audit_off";
  if (error.status === 401 || error.status === 403) return "refused";
  if (error.status === 400) return null;
  return "unreachable";
}
const WORTH_SAYING = /* @__PURE__ */ new Set(["invalid_options", "unauthorized", "activity_key_required", "invalid_response"]);
const worthSaying = (error) => WORTH_SAYING.has(error.code) || error.status >= 300 && error.status < 400;
class ShardlensReader {
  #endpoint;
  #counts;
  #activity;
  #warn;
  #said = /* @__PURE__ */ new Set();
  #cache;
  constructor(target, options = {}) {
    this.#endpoint = collectorOrigin(target.url);
    this.#cache = new import_timedCache.TimedCache(CACHE_MS, MAX_CACHED, options.now);
    this.#warn = options.warn ?? (() => void 0);
    const clientFor = (apiKey) => this.#endpoint === null || apiKey === void 0 ? null : (0, import_client.createShardlensClient)({
      endpoint: this.#endpoint,
      apiKey,
      timeoutMs: import_constants.LIMITS.externalApiTimeoutMs,
      ...options.fetch === void 0 ? {} : { fetch: options.fetch }
    });
    this.#counts = clientFor(target.readKey ?? target.activityKey);
    this.#activity = clientFor(target.activityKey);
  }
  /** Null until an address a key may go to is set. */
  get collector() {
    return this.#endpoint;
  }
  /** Whether who ran what can be asked at all, before asking. */
  get readsActivity() {
    return this.#activity !== null;
  }
  /** Answers from the last minute are shared, so paging and sorting a table does not ask the collector each time. */
  async query(spec) {
    const schema = import_shardlensAnswers.COLLECTOR_ANSWERS[spec.kind];
    return this.#cached(JSON.stringify(spec), this.#counts, (client) => client.query(spec), schema);
  }
  async meta() {
    return this.#cached("meta", this.#counts, (client) => client.meta(), import_shardlensAnswers.metaAnswer);
  }
  /** One page of who ran what, newest first; only an activity key may ask. */
  async activityLog(filters, schema) {
    return this.#cached(
      `activity:${JSON.stringify(filters)}`,
      this.#activity,
      (client) => client.activity.log(filters),
      schema
    );
  }
  async topUsers(window, schema) {
    return this.#cached(`top-users:${window}`, this.#activity, (client) => client.activity.topUsers(window), schema);
  }
  /** The collector's live numbers, about once a second, until the signal aborts; null while there is no key. */
  live(signal) {
    return this.#counts?.live({ signal }) ?? null;
  }
  async #cached(id, client, ask, schema) {
    if (client === null) throw new AnalyticsUnavailable("off");
    return this.#cache.get(id, () => this.#ask(client, ask, schema));
  }
  async #ask(client, ask, schema) {
    let sent;
    try {
      sent = await ask(client);
    } catch (error) {
      if (!(error instanceof import_client.ShardlensClientError)) throw error;
      const problem = problemOf(error);
      if (problem === null) throw error;
      if (worthSaying(error)) this.#sayOnce(error.code, error.message);
      throw new AnalyticsUnavailable(problem);
    }
    const parsed = schema.safeParse(sent);
    if (parsed.success) return parsed.data;
    this.#sayOnce("shape", "The collector answered in a shape this version of the bot does not read.");
    throw new AnalyticsUnavailable("unreachable");
  }
  /** The client's messages never hold a key or the address it was given, so they are safe to log. */
  #sayOnce(code, message) {
    if (this.#said.has(code)) return;
    this.#said.add(code);
    this.#warn(`[SHARDLENS] Could not read the collector: ${message}`);
  }
}
const readers = /* @__PURE__ */ new WeakMap();
function readerFor(client) {
  let reader = readers.get(client);
  if (reader === void 0) {
    reader = new ShardlensReader(client.lensTarget, {
      warn: (message) => {
        client.logger.warn(message);
      }
    });
    readers.set(client, reader);
  }
  return reader;
}
function askFor(client, days, now = Date.now()) {
  const reader = readerFor(client);
  const range = rangeOf(days, now);
  return async (spec) => reader.query({ ...spec, range });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ALL_ROWS,
  AnalyticsUnavailable,
  FAILED_OUTCOMES,
  ShardlensReader,
  askFor,
  collectorOrigin,
  commandStep,
  dailySeries,
  eventProps,
  problemOf,
  rangeOf,
  readerFor,
  serverFilter,
  windowDays
});
//# sourceMappingURL=shardlensReader.util.js.map