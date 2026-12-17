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
var afk_util_exports = {};
__export(afk_util_exports, {
  awayConfirm: () => awayConfirm,
  awayNotice: () => awayNotice,
  goAway: () => goAway,
  shouldTell: () => shouldTell,
  welcomeBack: () => welcomeBack
});
module.exports = __toCommonJS(afk_util_exports);
var import_constants = require("../../config/constants.js");
var import_errors = require("../../core/errors.js");
var import_afkRepository = require("../../database/repositories/afkRepository.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
var import_shared = require("@testify/shared");
async function goAway(guildId, userId, note) {
  const cleaned = (0, import_shared.sanitiseLine)(note ?? "");
  if (cleaned.length > import_constants.AFK.maxNote) {
    throw new import_errors.UserFacingError(`Keep your note to ${String(import_constants.AFK.maxNote)} characters.`);
  }
  return (0, import_afkRepository.setAfk)(guildId, userId, cleaned);
}
function awayConfirm(record) {
  return (0, import_embeds.embed)({
    category: "community",
    title: "\u{1F4A4} You are away",
    description: [
      record.note === "" ? "Anybody who mentions you here is told you are away." : `Anybody who mentions you here is told: ${record.note}`,
      "It comes off the next time you send a message in this server."
    ].join("\n")
  });
}
function awayNotice(members) {
  return (0, import_embeds.embed)({
    category: "community",
    description: members.map((member) => {
      const note = member.note === "" ? "" : `: ${member.note}`;
      return `\u{1F4A4} **${(0, import_format.escapeMarkdown)(member.name)}** is away${note} \xB7 ${(0, import_format.discordTime)(member.since, "R")}`;
    }).join("\n")
  });
}
function welcomeBack(record, now = Date.now()) {
  return (0, import_embeds.embed)({
    category: "community",
    description: `\u{1F44B} Welcome back. Your away note is off \u2014 you were away for ${(0, import_format.formatDurationLong)(now - record.updatedAt.getTime())}.`
  });
}
const lastTold = /* @__PURE__ */ new Map();
function shouldTell(guildId, channelId, userId, now = Date.now()) {
  const key = `${guildId}:${channelId}:${userId}`;
  const last = lastTold.get(key);
  if (last !== void 0 && now - last < import_constants.AFK.noticeEveryMs) return false;
  if (lastTold.size > 1e3) {
    for (const [entry, at] of lastTold) if (now - at >= import_constants.AFK.noticeEveryMs) lastTold.delete(entry);
  }
  lastTold.set(key, now);
  return true;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  awayConfirm,
  awayNotice,
  goAway,
  shouldTell,
  welcomeBack
});
//# sourceMappingURL=afk.util.js.map