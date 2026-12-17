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
var guildCache_exports = {};
__export(guildCache_exports, {
  FRESH_MS: () => FRESH_MS,
  GuildListCache: () => GuildListCache,
  STALE_MS: () => STALE_MS,
  guildLists: () => guildLists
});
module.exports = __toCommonJS(guildCache_exports);
const FRESH_MS = 3e4;
const STALE_MS = 15 * 6e4;
const MAX_ENTRIES = 1e3;
class GuildListCache {
  #entries = /* @__PURE__ */ new Map();
  fresh(userId, now = Date.now()) {
    const entry = this.#entries.get(userId);
    return entry !== void 0 && now - entry.at < FRESH_MS ? entry.guilds : null;
  }
  stale(userId, now = Date.now()) {
    const entry = this.#entries.get(userId);
    return entry !== void 0 && now - entry.at < STALE_MS ? entry.guilds : null;
  }
  set(userId, guilds, now = Date.now()) {
    this.#entries.delete(userId);
    this.#entries.set(userId, { guilds, at: now });
    const oldest = this.#entries.keys().next();
    if (this.#entries.size > MAX_ENTRIES && oldest.done !== true) this.#entries.delete(oldest.value);
  }
  forget(userId) {
    this.#entries.delete(userId);
  }
}
const guildLists = new GuildListCache();
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  FRESH_MS,
  GuildListCache,
  STALE_MS,
  guildLists
});
//# sourceMappingURL=guildCache.js.map