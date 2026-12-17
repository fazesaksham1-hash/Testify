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
var memberBulk_util_exports = {};
__export(memberBulk_util_exports, {
  actOnEach: () => actOnEach
});
module.exports = __toCommonJS(memberBulk_util_exports);
var import_errors = require("../../core/errors.js");
var import_moderationActions = require("./moderationActions.util.js");
function neverActedOn(guild, userId, actor) {
  if (userId === actor.readerId) return "you";
  if (userId === guild.ownerId) return "owner";
  if (userId === actor.botId) return "bot";
  return null;
}
async function actOnOne(guild, userId, actor, ranked, attempt) {
  const member = await guild.members.fetch(userId).catch(() => null);
  const username = member?.user.username ?? null;
  const fixed = neverActedOn(guild, userId, actor);
  if (fixed !== null) return { userId, username, skipped: fixed };
  if (member === null) return { userId, username, skipped: "left" };
  if (ranked) {
    const block = actor.moderator === null ? "notMember" : (0, import_moderationActions.moderationBlock)(actor.moderator, member, actor.botId);
    if (block !== null) return { userId, username, skipped: block };
  }
  try {
    return { userId, username, skipped: await attempt(member) === "already" ? "already" : null };
  } catch (error) {
    guild.client.logger.debug(
      { err: (0, import_errors.toError)(error), guildId: guild.id, userId },
      "[MEMBERS] Discord refused one member of a bulk action. The rest carried on."
    );
    return { userId, username, skipped: "failed" };
  }
}
async function actOnEach(guild, userIds, actor, ranked, attempt) {
  const outcomes = [];
  for (const userId of userIds) outcomes.push(await actOnOne(guild, userId, actor, ranked, attempt));
  return outcomes;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  actOnEach
});
//# sourceMappingURL=memberBulk.util.js.map