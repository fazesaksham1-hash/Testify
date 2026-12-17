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
var moderationActions_util_exports = {};
__export(moderationActions_util_exports, {
  actionEmbed: () => actionEmbed,
  assertModeratable: () => assertModeratable,
  auditReason: () => auditReason,
  blockText: () => blockText,
  dmEmbed: () => dmEmbed,
  moderationBlock: () => moderationBlock,
  moderationProblem: () => moderationProblem,
  notifyTarget: () => notifyTarget,
  timedOutEmbed: () => timedOutEmbed
});
module.exports = __toCommonJS(moderationActions_util_exports);
var import_strings = require("../../config/strings.js");
var import_theme = require("../../config/theme.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
const AUDIT_REASON_MAX = 512;
function auditReason(text) {
  return (0, import_format.truncate)(text, AUDIT_REASON_MAX);
}
function moderationBlock(moderator, target, botId) {
  const guild = target.guild;
  if (target.id === moderator.id) return "you";
  if (target.id === (botId ?? guild.members.me?.id)) return "bot";
  if (target.id === guild.ownerId) return "owner";
  if (moderator.id !== guild.ownerId && moderator.roles.highest.position <= target.roles.highest.position) {
    return "outranked";
  }
  const me = guild.members.me;
  if (me && me.roles.highest.position <= target.roles.highest.position) return "botOutranked";
  return null;
}
const BLOCK_TEXT = {
  you: import_strings.strings.moderation.selfTarget,
  bot: import_strings.strings.moderation.botTarget,
  owner: "You cannot moderate the server owner.",
  outranked: import_strings.strings.moderation.hierarchyUser,
  botOutranked: import_strings.strings.moderation.hierarchyBot,
  notMember: "Only somebody in this server can moderate its members."
};
function blockText(block) {
  return BLOCK_TEXT[block];
}
function moderationProblem(moderator, target, botId) {
  const block = moderationBlock(moderator, target, botId);
  return block === null ? null : BLOCK_TEXT[block];
}
function assertModeratable(ctx, target) {
  const problem = moderationProblem((0, import_command.asMember)(ctx), target, ctx.client.user?.id);
  if (problem !== null) throw new import_errors.UserFacingError(problem);
}
async function notifyTarget(user, builder) {
  try {
    await user.send({ embeds: [builder] });
    return true;
  } catch {
    return false;
  }
}
function actionEmbed(options) {
  return (0, import_embeds.embed)({
    category: "moderation",
    title: `${options.emoji} ${options.action}`,
    fields: [
      { name: "User", value: `${options.target} (\`${options.target.id}\`)`, inline: true },
      { name: "Moderator", value: `${options.moderator}`, inline: true },
      { name: "Reason", value: options.reason },
      ...options.extra ?? []
    ],
    thumbnail: options.target.displayAvatarURL(),
    footer: options.guild.name
  });
}
function timedOutEmbed(options) {
  return actionEmbed({
    action: "Member timed out",
    emoji: import_theme.theme.emoji.moderation,
    guild: options.guild,
    target: options.target,
    moderator: options.moderator,
    reason: options.reason,
    extra: [
      { name: "Duration", value: (0, import_format.formatDurationLong)(options.durationMs), inline: true },
      { name: "Notified", value: options.notified ? "Yes" : "No", inline: true }
    ]
  });
}
function dmEmbed(options) {
  return (0, import_embeds.embed)({
    category: "moderation",
    title: `${options.emoji} ${"headline" in options ? options.headline : `You were ${options.action}`}`,
    fields: [
      { name: "Server", value: options.guild.name, inline: true },
      { name: "Moderator", value: options.moderator.username, inline: true },
      { name: "Reason", value: options.reason },
      ...options.extra ?? []
    ],
    footer: options.guild.name
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  actionEmbed,
  assertModeratable,
  auditReason,
  blockText,
  dmEmbed,
  moderationBlock,
  moderationProblem,
  notifyTarget,
  timedOutEmbed
});
//# sourceMappingURL=moderationActions.util.js.map