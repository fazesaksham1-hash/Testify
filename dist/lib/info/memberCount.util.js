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
var memberCount_util_exports = {};
__export(memberCount_util_exports, {
  countMembers: () => countMembers,
  readMemberCounts: () => readMemberCounts
});
module.exports = __toCommonJS(memberCount_util_exports);
var import_constants = require("../../config/constants.js");
function countMembers(total, members, now) {
  let bots = 0;
  let joinedDay = 0;
  let joinedWeek = 0;
  for (const member of members) {
    if (member.bot) bots += 1;
    if (member.joinedTimestamp === null) continue;
    const since = now - member.joinedTimestamp;
    if (since < import_constants.DAY_MS) joinedDay += 1;
    if (since < import_constants.WEEK_MS) joinedWeek += 1;
  }
  return { total, people: Math.max(0, total - bots), bots, joinedDay, joinedWeek };
}
async function readMemberCounts(guild, now = Date.now()) {
  await guild.members.fetch().catch(() => null);
  const members = [...guild.members.cache.values()].map((member) => ({
    bot: member.user.bot,
    joinedTimestamp: member.joinedTimestamp
  }));
  return countMembers(guild.memberCount, members, now);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  countMembers,
  readMemberCounts
});
//# sourceMappingURL=memberCount.util.js.map