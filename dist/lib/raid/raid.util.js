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
var raid_util_exports = {};
__export(raid_util_exports, {
  JoinWatch: () => JoinWatch,
  ageFromText: () => ageFromText,
  holdUntil: () => holdUntil,
  joinWatch: () => joinWatch,
  wholeNumber: () => wholeNumber
});
module.exports = __toCommonJS(raid_util_exports);
var import_constants = require("../../config/constants.js");
var import_duration = require("../format/duration.util.js");
var import_shared = require("@testify/shared");
function holdUntil(createdAt, minAccountAgeMinutes, now) {
  if (minAccountAgeMinutes <= 0) return null;
  const until = createdAt + minAccountAgeMinutes * import_constants.MINUTE_MS;
  return until > now ? until : null;
}
const MOST_KEPT = import_shared.RAID_LIMITS.maxSpikeJoins * 5;
const MOST_SERVERS = 5e3;
class JoinWatch {
  #joins = /* @__PURE__ */ new Map();
  #alertedAt = /* @__PURE__ */ new Map();
  /** A spike the first time the window fills, and again every `alertEveryMinutes` while it stays full. */
  record(guildId, join, settings) {
    if (this.#joins.size > MOST_SERVERS) this.#sweep(join.at);
    const windowMs = settings.spikeMinutes * import_constants.MINUTE_MS;
    const recent = (this.#joins.get(guildId) ?? []).filter((entry) => join.at - entry.at < windowMs);
    recent.push(join);
    this.#joins.set(guildId, recent.slice(-MOST_KEPT));
    if (recent.length < settings.spikeJoins || this.alerting(guildId, join.at)) return null;
    this.#alertedAt.set(guildId, join.at);
    return {
      joins: recent.length,
      minutes: settings.spikeMinutes,
      newest: recent.slice(-import_shared.RAID_LIMITS.listed).reverse(),
      held: recent.filter((entry) => entry.held === true).length
    };
  }
  /** True while a spike alert has been sent and is still recent, so a hold is not announced on its own as well. */
  alerting(guildId, now) {
    const at = this.#alertedAt.get(guildId);
    return at !== void 0 && now - at < import_shared.RAID_LIMITS.alertEveryMinutes * import_constants.MINUTE_MS;
  }
  forget(guildId) {
    this.#joins.delete(guildId);
    this.#alertedAt.delete(guildId);
  }
  #sweep(now) {
    const longest = import_shared.RAID_LIMITS.maxSpikeMinutes * import_constants.MINUTE_MS;
    for (const [guildId, joins] of this.#joins) {
      if (now - (joins.at(-1)?.at ?? 0) >= longest && !this.alerting(guildId, now)) this.forget(guildId);
    }
  }
}
const joinWatch = new JoinWatch();
function ageFromText(text) {
  const trimmed = text.trim();
  if (trimmed === "0") return 0;
  const ms = /^(?:\d+(?:\.\d+)?\s*[a-z]+\s*)+$/i.test(trimmed) ? (0, import_duration.parseDuration)(trimmed) : null;
  if (ms === null || ms <= 0 || ms % import_constants.MINUTE_MS !== 0) return null;
  const minutes = ms / import_constants.MINUTE_MS;
  return minutes <= import_shared.RAID_LIMITS.maxAccountAgeMinutes ? minutes : null;
}
function wholeNumber(text, min, max) {
  const trimmed = text.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return value >= min && value <= max ? value : null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  JoinWatch,
  ageFromText,
  holdUntil,
  joinWatch,
  wholeNumber
});
//# sourceMappingURL=raid.util.js.map