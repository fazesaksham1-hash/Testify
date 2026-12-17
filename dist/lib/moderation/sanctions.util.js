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
var sanctions_util_exports = {};
__export(sanctions_util_exports, {
  banUser: () => banUser,
  kickMember: () => kickMember,
  moderatorOf: () => moderatorOf,
  removeTimeout: () => removeTimeout,
  revokeSoftban: () => revokeSoftban,
  timeoutMember: () => timeoutMember,
  unbanUser: () => unbanUser
});
module.exports = __toCommonJS(sanctions_util_exports);
var import_constants = require("../../config/constants.js");
var import_strings = require("../../config/strings.js");
var import_theme = require("../../config/theme.js");
var import_errors = require("../../core/errors.js");
var import_moderationRepository = require("../../database/repositories/moderationRepository.js");
var import_appealLink = require("../appeals/appealLink.util.js");
var import_format = require("../format/format.util.js");
var import_caseActions = require("./caseActions.util.js");
var import_moderationActions = require("./moderationActions.util.js");
function moderatorOf(user) {
  return { id: user.id, name: user.username };
}
const MAX_TIMEOUT_MS = 28 * import_constants.DAY_MS;
async function kickMember(guild, member, moderator, reason) {
  if (!member.kickable) throw new import_errors.UserFacingError(import_strings.strings.moderation.notModeratable);
  const notified = await (0, import_moderationActions.notifyTarget)(
    member.user,
    (0, import_moderationActions.dmEmbed)({
      action: `kicked from ${guild.name}`,
      emoji: import_theme.theme.emoji.moderation,
      guild,
      moderator: { username: moderator.name },
      reason
    })
  );
  await member.kick((0, import_moderationActions.auditReason)(`${moderator.name}: ${reason}`));
  await (0, import_caseActions.recordCase)(guild, { action: "kick", user: member.user, moderator, reason });
  return { notified };
}
async function banUser(guild, user, member, moderator, reason, deleteDays = 0) {
  if (member !== null && !member.bannable) throw new import_errors.UserFacingError(import_strings.strings.moderation.notModeratable);
  const existing = await guild.bans.fetch(user.id).catch(() => null);
  if (existing !== null) throw new import_errors.UserFacingError(`${user.username} is already banned.`);
  const appeal = member === null ? null : await (0, import_appealLink.appealLink)(guild.client, guild.id);
  const notified = member === null ? false : await (0, import_moderationActions.notifyTarget)(
    user,
    (0, import_moderationActions.dmEmbed)({
      action: `banned from ${guild.name}`,
      emoji: import_theme.theme.emoji.moderation,
      guild,
      moderator: { username: moderator.name },
      reason,
      ...appeal === null ? {} : { extra: [{ name: "Appeal", value: `Sign in at ${appeal} to ask for the ban to be lifted.` }] }
    })
  );
  await guild.members.ban(user.id, {
    reason: (0, import_moderationActions.auditReason)(`${moderator.name}: ${reason}`),
    deleteMessageSeconds: deleteDays * 86400
  });
  await (0, import_caseActions.recordCase)(guild, { action: "ban", user, moderator, reason });
  return { notified };
}
async function unbanUser(guild, userId, moderator, reason) {
  const ban = await guild.bans.fetch(userId).catch(() => null);
  if (ban === null) throw new import_errors.UserFacingError("That user is not banned in this server.");
  await guild.bans.remove(userId, (0, import_moderationActions.auditReason)(`${moderator.name}: ${reason}`));
  await (0, import_caseActions.recordCase)(guild, { action: "unban", user: ban.user, moderator, reason });
  return ban.user;
}
async function timeoutMember(guild, member, moderator, durationMs, reason) {
  if (durationMs <= 0) throw new import_errors.UserFacingError("That duration is not valid. Try something like `10m`, `2h` or `3d`.");
  if (durationMs > MAX_TIMEOUT_MS) throw new import_errors.UserFacingError("Discord only allows timeouts of up to 28 days.");
  if (!member.moderatable) throw new import_errors.UserFacingError(import_strings.strings.moderation.notModeratable);
  const notified = await (0, import_moderationActions.notifyTarget)(
    member.user,
    (0, import_moderationActions.dmEmbed)({
      action: `timed out in ${guild.name}`,
      emoji: import_theme.theme.emoji.moderation,
      guild,
      moderator: { username: moderator.name },
      reason,
      extra: [{ name: "Duration", value: (0, import_format.formatDurationLong)(durationMs), inline: true }]
    })
  );
  await member.timeout(durationMs, (0, import_moderationActions.auditReason)(`${moderator.name}: ${reason}`));
  await (0, import_caseActions.recordCase)(guild, { action: "timeout", user: member.user, moderator, reason, durationMs });
  return { notified };
}
async function removeTimeout(guild, member, moderator, reason) {
  if ((member.communicationDisabledUntilTimestamp ?? 0) <= Date.now()) {
    throw new import_errors.UserFacingError(`${member.user.username} is not currently timed out.`);
  }
  if (!member.moderatable) throw new import_errors.UserFacingError(import_strings.strings.moderation.notModeratable);
  await member.timeout(null, (0, import_moderationActions.auditReason)(`${moderator.name}: ${reason}`));
  const notified = await (0, import_moderationActions.notifyTarget)(
    member.user,
    (0, import_moderationActions.dmEmbed)({
      headline: `Your timeout in ${guild.name} was lifted`,
      emoji: import_theme.theme.emoji.success,
      guild,
      moderator: { username: moderator.name },
      reason
    })
  );
  await (0, import_caseActions.recordCase)(guild, { action: "untimeout", user: member.user, moderator, reason });
  return { notified };
}
async function revokeSoftban(guild, userId, by) {
  if (await (0, import_moderationRepository.getActiveSoftban)(guild.id, userId) === null) return false;
  const ban = await guild.bans.fetch(userId).catch(() => null);
  await guild.bans.remove(userId, `Softban lifted early by ${by.name}`).catch(() => null);
  const lifted = await (0, import_moderationRepository.deactivateSoftban)(guild.id, userId);
  if (ban !== null)
    await (0, import_caseActions.recordCase)(guild, { action: "unban", user: ban.user, moderator: by, reason: "Softban lifted early" });
  return lifted;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  banUser,
  kickMember,
  moderatorOf,
  removeTimeout,
  revokeSoftban,
  timeoutMember,
  unbanUser
});
//# sourceMappingURL=sanctions.util.js.map