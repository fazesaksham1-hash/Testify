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
var appealActions_util_exports = {};
__export(appealActions_util_exports, {
  applyAppealSettings: () => applyAppealSettings,
  clearListedBans: () => clearListedBans,
  decideOnAppeal: () => decideOnAppeal,
  readAppealSettings: () => readAppealSettings,
  readOwnAppeals: () => readOwnAppeals,
  submitAppeal: () => submitAppeal,
  toAppealRow: () => toAppealRow
});
module.exports = __toCommonJS(appealActions_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_errors = require("../../core/errors.js");
var import_appealRepository = require("../../database/repositories/appealRepository.js");
var import_appealLink = require("./appealLink.util.js");
var import_appealPanel = require("./appealPanel.util.js");
var import_channels = require("../discord/channels.util.js");
var import_timedCache = require("../infra/timedCache.util.js");
var import_sanctions = require("../moderation/sanctions.util.js");
var import_shared = require("@testify/shared");
const SILENT = { allowedMentions: { parse: [] } };
async function readAppealSettings(client, guild) {
  const [stored, open] = await Promise.all([(0, import_appealRepository.getAppealSettings)(guild.id), (0, import_appealRepository.countOpenAppeals)(guild.id)]);
  const channelId = stored?.channelId ?? null;
  return {
    enabled: stored?.enabled ?? false,
    channelId,
    canSend: channelId !== null && (0, import_channels.canPostIn)(guild, channelId),
    cooldownDays: (0, import_shared.cooldownOf)(stored?.cooldownDays),
    dashboard: (0, import_appealLink.takesAppeals)(client),
    open
  };
}
async function applyAppealSettings(client, guild, patch, updatedBy) {
  const current = await readAppealSettings(client, guild);
  const channelId = patch.channelId === void 0 ? current.channelId : patch.channelId;
  const enabled = patch.enabled ?? current.enabled;
  if (patch.enabled === true && !current.dashboard) {
    throw new import_errors.UserFacingError("Appeals are written on the web dashboard, and this bot does not run one.");
  }
  if (patch.enabled === true && channelId === null) {
    throw new import_errors.UserFacingError("Pick a channel for appeals before turning them on.");
  }
  if (patch.channelId !== void 0 && patch.channelId !== null && !(0, import_channels.canPostIn)(guild, patch.channelId)) {
    throw new import_errors.UserFacingError("I cannot post in that channel. Pick one I can send messages to.");
  }
  await (0, import_appealRepository.saveAppealSettings)(
    guild.id,
    {
      enabled: channelId === null ? false : enabled,
      channelId,
      ...patch.cooldownDays === void 0 ? {} : { cooldownDays: patch.cooldownDays }
    },
    updatedBy
  );
  return readAppealSettings(client, guild);
}
function ownAppeal(appeal) {
  return {
    id: appeal.id,
    guildId: appeal.guildId,
    status: appeal.status,
    text: appeal.text,
    reason: appeal.reason,
    createdAt: appeal.createdAt.toISOString(),
    decidedAt: appeal.decidedAt?.toISOString() ?? null
  };
}
async function isBanned(guild, userId) {
  if (guild.members.me?.permissions.has(import_discord.PermissionFlagsBits.BanMembers) !== true) return false;
  return guild.bans.fetch({ user: userId, force: true }).then(
    () => true,
    () => false
  );
}
const listedBans = new import_timedCache.TimedCache(import_constants.MINUTE_MS, 1e4);
function clearListedBans() {
  listedBans.clear();
}
async function appealBlock(guild, userId, cooldownDays) {
  const latest = await (0, import_appealRepository.latestAppeal)(guild.id, userId);
  const open = latest?.status === "open" ? latest : null;
  const refusedAt = latest?.status === "refused" ? latest.decidedAt : null;
  return { open, againAt: (0, import_shared.appealAgainAt)(refusedAt, (0, import_shared.cooldownOf)(cooldownDays)) };
}
async function readOwnAppeals(client, userId) {
  const guildIds = await (0, import_appealRepository.appealGuildIds)();
  const guilds = guildIds.flatMap((id) => {
    const guild = client.guilds.cache.get(id);
    return guild === void 0 ? [] : [guild];
  });
  const servers = await Promise.all(
    guilds.map(async (guild) => {
      if (!await listedBans.get(`${guild.id}:${userId}`, () => isBanned(guild, userId))) return null;
      const settings = await (0, import_appealRepository.getAppealSettings)(guild.id);
      const { open, againAt } = await appealBlock(guild, userId, settings?.cooldownDays ?? 0);
      return {
        guildId: guild.id,
        name: guild.name,
        iconUrl: guild.iconURL({ size: 64 }),
        open: open === null ? null : ownAppeal(open),
        againAt: againAt?.toISOString() ?? null
      };
    })
  );
  const sent = await (0, import_appealRepository.userAppeals)(userId);
  return {
    servers: servers.filter((server) => server !== null),
    appeals: sent.map((appeal) => ({
      ...ownAppeal(appeal),
      guildName: client.guilds.cache.get(appeal.guildId)?.name ?? null
    }))
  };
}
async function submitAppeal(client, guildId, user, text) {
  const guild = client.guilds.cache.get(guildId);
  const settings = guild === void 0 ? null : await (0, import_appealRepository.getAppealSettings)(guild.id);
  if (guild === void 0 || settings?.enabled !== true || settings.channelId === null || !(0, import_appealLink.takesAppeals)(client)) {
    throw new import_errors.UserFacingError("That server does not take appeals.");
  }
  if (!await isBanned(guild, user.id)) throw new import_errors.UserFacingError("You are not banned from that server.");
  const { open, againAt } = await appealBlock(guild, user.id, settings.cooldownDays);
  if (open !== null) throw new import_errors.UserFacingError("Your appeal to that server is still waiting for a decision.");
  if (againAt !== null) {
    throw new import_errors.UserFacingError("Your last appeal was refused. You can appeal again once the server's wait is over.");
  }
  const channel = await guild.channels.fetch(settings.channelId).catch(() => null);
  if (channel?.isSendable() !== true) {
    throw new import_errors.UserFacingError("That server cannot take appeals right now. Try again later.");
  }
  const appeal = await (0, import_appealRepository.createAppeal)({ guildId: guild.id, userId: user.id, username: user.username, text });
  if (appeal === null) throw new import_errors.UserFacingError("Your appeal to that server is still waiting for a decision.");
  try {
    const sent = await channel.send({ ...(0, import_appealPanel.appealPost)(appeal), ...SILENT });
    await (0, import_appealRepository.setAppealMessage)(guild.id, appeal.id, { channelId: channel.id, messageId: sent.id });
    return ownAppeal(appeal);
  } catch (error) {
    await (0, import_appealRepository.deleteAppeal)(guild.id, appeal.id);
    throw error;
  }
}
async function refreshAppealPost(guild, appeal) {
  if (appeal.channelId === null || appeal.messageId === null) return;
  const channel = await guild.channels.fetch(appeal.channelId).catch(() => null);
  if (channel?.isTextBased() !== true) return;
  const message = await channel.messages.fetch(appeal.messageId).catch(() => null);
  await message?.edit({ ...(0, import_appealPanel.appealPost)(appeal), ...SILENT });
}
async function decideOnAppeal(client, guild, appealId, decision, by) {
  const decided = await (0, import_appealRepository.decideAppeal)(guild.id, appealId, {
    ...decision,
    by: by.id,
    byName: by.username,
    at: /* @__PURE__ */ new Date()
  });
  if (decided === null) throw new import_errors.UserFacingError("That appeal has already been decided.");
  if (decided.status === "accepted" && await isBanned(guild, decided.userId)) {
    try {
      await (0, import_sanctions.unbanUser)(guild, decided.userId, (0, import_sanctions.moderatorOf)(by), decision.reason || "Appeal accepted");
    } catch (error) {
      await (0, import_appealRepository.reopenAppeal)(guild.id, appealId);
      throw new import_errors.UserFacingError(
        error instanceof import_errors.UserFacingError ? error.message : "Discord refused the unban. Check that I have Ban Members."
      );
    }
  }
  await refreshAppealPost(guild, decided).catch((error) => {
    client.logger.warn(
      { err: (0, import_errors.toError)(error), guildId: guild.id },
      "[APPEALS] The appeal's post could not be updated with the decision. Check the bot can still edit messages there."
    );
  });
  await client.users.fetch(decided.userId).then((user) => user.send({ content: (0, import_appealPanel.appealDecisionText)(decided, guild.name), ...SILENT })).catch(() => {
    client.logger.debug({ guildId: guild.id }, "[APPEALS] Could not tell the person what was decided.");
  });
  return decided;
}
function appealLinkOf(appeal) {
  return appeal.channelId === null || appeal.messageId === null ? null : `https://discord.com/channels/${appeal.guildId}/${appeal.channelId}/${appeal.messageId}`;
}
function toAppealRow(appeal) {
  return {
    id: appeal.id,
    userId: appeal.userId,
    username: appeal.username,
    text: appeal.text,
    status: appeal.status,
    reason: appeal.reason,
    decidedByName: appeal.decidedByName,
    decidedAt: appeal.decidedAt?.toISOString() ?? null,
    createdAt: appeal.createdAt.toISOString(),
    messageUrl: appealLinkOf(appeal)
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyAppealSettings,
  clearListedBans,
  decideOnAppeal,
  readAppealSettings,
  readOwnAppeals,
  submitAppeal,
  toAppealRow
});
//# sourceMappingURL=appealActions.util.js.map