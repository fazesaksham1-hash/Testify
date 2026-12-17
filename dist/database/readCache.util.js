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
var readCache_util_exports = {};
__export(readCache_util_exports, {
  ReadCache: () => ReadCache
});
module.exports = __toCommonJS(readCache_util_exports);
var import_constants = require("../config/constants.js");
class ReadCache {
  constructor(ttlMs = import_constants.CACHE.guildSettingsTtlMs, maxEntries = import_constants.CACHE.guildSettingsMaxEntries) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
  }
  ttlMs;
  maxEntries;
  entries = /* @__PURE__ */ new Map();
  /** Counts every write, so a read can tell whether one landed while it was waiting on the database. */
  writes = 0;
  async read(key, load) {
    const cached = this.entries.get(key);
    if (cached !== void 0 && cached.expiresAt > Date.now()) return cached.value;
    const writesBefore = this.writes;
    const value = await load();
    if (this.writes === writesBefore) this.keep(key, value);
    return value;
  }
  /** After a write that knows what it stored. */
  set(key, value) {
    this.writes += 1;
    this.keep(key, value);
    return value;
  }
  /** After a write, never before it, or a read in between would keep what the write was replacing. */
  forget(key) {
    this.writes += 1;
    this.entries.delete(key);
  }
  clear() {
    this.writes += 1;
    this.entries.clear();
  }
  get size() {
    return this.entries.size;
  }
  keep(key, value) {
    if (this.entries.size >= this.maxEntries && !this.entries.has(key)) this.entries.clear();
    this.entries.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ReadCache
});
//# sourceMappingURL=readCache.util.js.map