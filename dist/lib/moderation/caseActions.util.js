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
var caseActions_util_exports = {};
__export(caseActions_util_exports, {
  CASE_ACTION_LABELS: () => CASE_ACTION_LABELS,
  applyCaseSettings: () => applyCaseSettings,
  caseEmbed: () => caseEmbed,
  readCase: () => readCase,
  readCaseSettings: () => readCaseSettings,
  readCases: () => readCases,
  recordCase: () => recordCase
});
module.exports = __toCommonJS(caseActions_util_exports);
var import_theme = require("../../config/theme.js");
var import_errors = require("../../core/errors.js");
var import_caseRepository = require("../../database/repositories/caseRepository.js");
var import_moderationRepository = require("../../database/repositories/moderationRepository.js");
var import_channels = require("../discord/channels.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
var import_shared = require("@testify/shared");
const CASE_ACTION_LABELS = {
  warn: "Warning",
  timeout: "Timeout",
  untimeout: "Timeout removed",
  kick: "Kick",
  ban: "Ban",
  softban: "Softban",
  unban: "Unban"
};
function toModCase(stored) {
  return {
    number: stored.number,
    action: stored.action,
    userId: stored.userId,
    username: stored.username,
    moderatorId: stored.moderatorId,
    moderatorName: stored.moderatorName,
    reason: stored.reason,
    durationMs: stored.durationMs ?? null,
    at: new Date(stored.createdAt).toISOString()
  };
}
function caseEmbed(modCase) {
  return (0, import_embeds.embed)({
    category: "moderation",
    title: `${import_theme.theme.emoji.moderation} ${modCase.number === null ? "Earlier warning" : `Case ${String(modCase.number)}`} \xB7 ${CASE_ACTION_LABELS[modCase.action]}`,
    fields: [
      { name: "Member", value: `<@${modCase.userId}> \xB7 ${modCase.username} (\`${modCase.userId}\`)`, inline: false },
      {
        name: "Moderator",
        value: modCase.moderatorId === import_shared.DELETED_USER_ID ? modCase.moderatorName : `<@${modCase.moderatorId}> \xB7 ${modCase.moderatorName}`,
        inline: true
      },
      ...modCase.durationMs === null ? [] : [{ name: "For", value: (0, import_format.formatDurationLong)(modCase.durationMs), inline: true }],
      { name: "When", value: (0, import_format.discordTime)(new Date(modCase.at), "f"), inline: true },
      { name: "Reason", value: modCase.reason.slice(0, 1024), inline: false }
    ]
  });
}
async function postCase(guild, modCase) {
  const channelId = (await (0, import_caseRepository.getCaseSettings)(guild.id))?.logChannelId ?? null;
  if (channelId === null) return;
  const channel = await guild.channels.fetch(channelId).catch(() => null);
  if (channel?.isSendable() !== true) return;
  await channel.send({ embeds: [caseEmbed(modCase)], allowedMentions: { parse: [] } });
}
async function recordCase(guild, input) {
  try {
    const number = await (0, import_caseRepository.nextCaseNumber)(guild.id);
    const modCase = toModCase(
      await (0, import_caseRepository.createCase)(guild.id, number, {
        action: input.action,
        userId: input.user.id,
        username: input.user.username,
        moderatorId: input.moderator.id,
        moderatorName: input.moderator.name,
        reason: input.reason,
        durationMs: input.durationMs ?? null
      })
    );
    await postCase(guild, modCase).catch((error) => {
      guild.client.logger.warn(
        { err: (0, import_errors.toError)(error), guildId: guild.id },
        "[CASES] A case could not be posted to the log channel. Check the bot can still send messages there."
      );
    });
    return modCase;
  } catch (error) {
    guild.client.logger.error(
      { err: (0, import_errors.toError)(error), guildId: guild.id },
      "[CASES] A moderation case could not be recorded. The action itself went through."
    );
    return null;
  }
}
function caseMatches(modCase, query) {
  const trimmed = query.trim();
  if (trimmed === "") return true;
  const number = /^#?(\d{1,9})$/.exec(trimmed)?.[1];
  if (number !== void 0 && modCase.number === Number(number)) return true;
  const id = (0, import_shared.idFromQuery)(trimmed);
  if (id !== null) return modCase.userId === id || modCase.moderatorId === id;
  const lower = trimmed.toLowerCase();
  return modCase.username.toLowerCase().includes(lower) || modCase.moderatorName.toLowerCase().includes(lower) || modCase.reason.toLowerCase().includes(lower);
}
async function earlierWarnings(guildId, userId) {
  const records = await (0, import_moderationRepository.listGuildWarnings)(guildId);
  return records.filter((record) => userId === void 0 || record.userId === userId).flatMap(
    (record) => record.warnings.filter((warning) => warning.caseNumber === void 0 || warning.caseNumber === null).map((warning) => ({
      number: null,
      action: "warn",
      userId: record.userId,
      username: record.userTag,
      moderatorId: warning.executorId,
      moderatorName: warning.executorTag,
      reason: warning.reason,
      durationMs: null,
      at: new Date(warning.timestamp).toISOString()
    }))
  );
}
async function readCases(guildId, options = {}) {
  const [cases, earlier] = await Promise.all([
    (0, import_caseRepository.listCases)(guildId, options.userId),
    earlierWarnings(guildId, options.userId)
  ]);
  const all = [...cases.map(toModCase), ...earlier].filter((modCase) => options.action === void 0 || modCase.action === options.action).filter((modCase) => caseMatches(modCase, options.query ?? "")).sort((a, b) => b.at.localeCompare(a.at) || (b.number ?? 0) - (a.number ?? 0));
  const perPage = options.perPage ?? import_shared.CASE_LIMITS.perPage;
  const pages = Math.max(1, Math.ceil(all.length / perPage));
  const page = Math.min(Math.max(1, options.page ?? 1), pages);
  return { items: all.slice((page - 1) * perPage, page * perPage), total: all.length, page, perPage };
}
async function readCase(guildId, number) {
  const stored = await (0, import_caseRepository.findCase)(guildId, number);
  if (stored === null) throw new import_errors.UserFacingError(`There is no case ${String(number)} in this server.`);
  return toModCase(stored);
}
async function readCaseSettings(guild) {
  const logChannelId = (await (0, import_caseRepository.getCaseSettings)(guild.id))?.logChannelId ?? null;
  return { logChannelId, canSend: logChannelId !== null && (0, import_channels.canPostIn)(guild, logChannelId) };
}
async function applyCaseSettings(guild, logChannelId, updatedBy) {
  if (logChannelId !== null && !(0, import_channels.canPostIn)(guild, logChannelId)) {
    throw new import_errors.UserFacingError("I cannot post in that channel. Pick one I can send messages to.");
  }
  await (0, import_caseRepository.saveCaseSettings)(guild.id, logChannelId, updatedBy);
  return readCaseSettings(guild);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CASE_ACTION_LABELS,
  applyCaseSettings,
  caseEmbed,
  readCase,
  readCaseSettings,
  readCases,
  recordCase
});
//# sourceMappingURL=caseActions.util.js.map