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
var timedCache_util_exports = {};
__export(timedCache_util_exports, {
  TimedCache: () => TimedCache
});
module.exports = __toCommonJS(timedCache_util_exports);
class TimedCache {
  constructor(ttlMs, maxEntries = Number.POSITIVE_INFINITY, now = Date.now) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
    this.now = now;
  }
  ttlMs;
  maxEntries;
  now;
  #entries = /* @__PURE__ */ new Map();
  /** Whether an answer for `key` is held, or on its way, and still fresh. */
  has(key) {
    const found = this.#entries.get(key);
    return found !== void 0 && this.now() - found.at < this.ttlMs;
  }
  get(key, load) {
    const found = this.#entries.get(key);
    if (found !== void 0 && this.now() - found.at < this.ttlMs) return found.value;
    const value = load();
    this.#entries.delete(key);
    this.#entries.set(key, { at: this.now(), value });
    void value.catch(() => {
      if (this.#entries.get(key)?.value === value) this.#entries.delete(key);
    });
    for (const oldest of this.#entries.keys()) {
      if (this.#entries.size <= this.maxEntries) break;
      this.#entries.delete(oldest);
    }
    return value;
  }
  clear() {
    this.#entries.clear();
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TimedCache
});
//# sourceMappingURL=timedCache.util.js.map