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
var logRing_exports = {};
__export(logRing_exports, {
  LOG_RANK: () => LOG_RANK,
  LogRing: () => LogRing,
  lineMentions: () => lineMentions,
  logRing: () => logRing,
  redact: () => redact
});
module.exports = __toCommonJS(logRing_exports);
var import_node_crypto = require("node:crypto");
var import_shared = require("@testify/shared");
const LOG_RANK = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 };
function lineMentions(record, needle) {
  if (record.message.toLowerCase().includes(needle)) return true;
  return JSON.stringify(record.context).toLowerCase().includes(needle);
}
const SECRET_KEY = /token|secret|password|passwd|credential|authorization|cookie|session|uri|url|dsn|key$/i;
const REDACTED = "[redacted]";
const MAX_DEPTH = 8;
const MAX_KEYS = 50;
const MAX_TEXT = 8e3;
const LEFT_OUT_OF_ERRORS = /* @__PURE__ */ new Set(["requestBody"]);
function clipped(text) {
  return text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}\u2026` : text;
}
function entriesOf(value, depth, skip) {
  const entries = Object.entries(value).filter(([key]) => !skip(key));
  const shown = entries.slice(0, MAX_KEYS).map(([key, item]) => [key, SECRET_KEY.test(key) ? REDACTED : redact(item, depth + 1)]);
  if (entries.length > MAX_KEYS) shown.push(["\u2026", `${String(entries.length - MAX_KEYS)} more`]);
  return shown;
}
function errorDetail(error, depth) {
  const detail = {
    name: error.name,
    message: clipped(error.message),
    stack: error.stack === void 0 ? null : clipped(error.stack)
  };
  for (const [key, item] of entriesOf(error, depth, (key2) => key2 in detail || LEFT_OUT_OF_ERRORS.has(key2))) {
    detail[key] = item;
  }
  if (error.cause !== void 0) detail.cause = redact(error.cause, depth + 1);
  return detail;
}
function redact(value, depth = 0) {
  if (typeof value === "string") return clipped(value);
  if (typeof value === "bigint") return value.toString();
  if (value === null || typeof value !== "object") return value;
  if (depth >= MAX_DEPTH) return "[\u2026]";
  if (Array.isArray(value)) return value.slice(0, 20).map((item) => redact(item, depth + 1));
  if (value instanceof Error) return errorDetail(value, depth);
  return Object.fromEntries(entriesOf(value, depth, () => false));
}
class LogRing {
  constructor(capacity = import_shared.LOG_LIMITS.linesPerRun) {
    this.capacity = capacity;
  }
  capacity;
  /** Named once per process, so each start is a run of its own in the history. */
  run = { id: (0, import_node_crypto.randomUUID)(), startedAt: Date.now() };
  records = [];
  unsent = [];
  seq = 0;
  push(input) {
    this.seq += 1;
    const record = { ...input, seq: this.seq, context: redact(input.context) };
    this.records.push(record);
    this.unsent.push(record);
    if (this.records.length > this.capacity) this.records.splice(0, this.records.length - this.capacity);
    if (this.unsent.length > this.capacity) this.unsent.splice(0, this.unsent.length - this.capacity);
  }
  /** Newest first; `matched` is counted before `limit` cuts the list. */
  recent({ limit = 200, minLevel = "trace", search } = {}) {
    const floor = LOG_RANK[minLevel];
    const needle = search?.trim().toLowerCase() ?? "";
    const found = this.records.filter(
      (record) => LOG_RANK[record.level] >= floor && (needle === "" || lineMentions(record, needle))
    );
    return { lines: found.slice(-limit).reverse(), matched: found.length };
  }
  /** Hands over every line the database has not had yet. */
  takeUnsent() {
    const taken = this.unsent;
    this.unsent = [];
    return taken;
  }
  /** Puts back lines the database refused, ahead of anything logged since, within the same bound. */
  putBack(records) {
    this.unsent = [...records, ...this.unsent].slice(-this.capacity);
  }
  /** Drops every line that mentions `needle`, here and among those not yet written. */
  forget(needle) {
    const lower = needle.toLowerCase();
    const kept = this.records.filter((record) => !lineMentions(record, lower));
    this.records.splice(0, this.records.length, ...kept);
    this.unsent = this.unsent.filter((record) => !lineMentions(record, lower));
  }
  /** How many lines it holds went wrong, and when the newest was written. */
  tally() {
    let errors = 0;
    let warnings = 0;
    for (const record of this.records) {
      if (LOG_RANK[record.level] >= LOG_RANK.error) errors += 1;
      else if (record.level === "warn") warnings += 1;
    }
    return { errors, warnings, lastAt: this.records.at(-1)?.at ?? null };
  }
  get size() {
    return this.records.length;
  }
  clear() {
    this.records.length = 0;
    this.unsent = [];
  }
}
const logRing = new LogRing();
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LOG_RANK,
  LogRing,
  lineMentions,
  logRing,
  redact
});
//# sourceMappingURL=logRing.js.map