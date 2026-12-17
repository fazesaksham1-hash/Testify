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
var tempVoiceActions_util_exports = {};
__export(tempVoiceActions_util_exports, {
  applyTempVoiceSettings: () => applyTempVoiceSettings,
  handleVoiceChange: () => handleVoiceChange,
  makeLobby: () => makeLobby,
  parseNameTemplate: () => parseNameTemplate,
  parseUserLimit: () => parseUserLimit,
  readTempVoiceSettings: () => readTempVoiceSettings,
  sweepTempChannels: () => sweepTempChannels
});
module.exports = __toCommonJS(tempVoiceActions_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_tempVoiceRepository = require("../../database/repositories/tempVoiceRepository.js");
var import_tempVoice = require("./tempVoice.constants.js");
var import_shared = require("@testify/shared");
const NEEDED = [import_discord.PermissionFlagsBits.ManageChannels, import_discord.PermissionFlagsBits.MoveMembers];
function botCanManage(guild) {
  return guild.members.me?.permissions.has(NEEDED) === true;
}
async function readTempVoiceSettings(guild) {
  const [stored, active] = await Promise.all([(0, import_tempVoiceRepository.getTempVoiceSettings)(guild.id), (0, import_tempVoiceRepository.countTempChannels)(guild.id)]);
  return {
    enabled: stored?.enabled ?? false,
    lobbyChannelId: stored?.lobbyChannelId ?? null,
    categoryId: stored?.categoryId ?? null,
    nameTemplate: stored?.nameTemplate ?? import_shared.TEMP_VOICE_LIMITS.defaultTemplate,
    userLimit: stored?.userLimit ?? 0,
    canManage: botCanManage(guild),
    active
  };
}
async function applyTempVoiceSettings(guild, patch, updatedBy) {
  const current = await readTempVoiceSettings(guild);
  const lobbyChannelId = patch.lobbyChannelId === void 0 ? current.lobbyChannelId : patch.lobbyChannelId;
  if (patch.enabled === true && lobbyChannelId === null) {
    throw new import_errors.UserFacingError("Pick or make a lobby before turning this on.");
  }
  if (patch.lobbyChannelId !== void 0 && patch.lobbyChannelId !== null && guild.channels.cache.get(patch.lobbyChannelId)?.type !== import_discord.ChannelType.GuildVoice) {
    throw new import_errors.UserFacingError("The lobby has to be a voice channel in this server.");
  }
  if (patch.categoryId !== void 0 && patch.categoryId !== null && guild.channels.cache.get(patch.categoryId)?.type !== import_discord.ChannelType.GuildCategory) {
    throw new import_errors.UserFacingError("Pick a category in this server for the new channels.");
  }
  await (0, import_tempVoiceRepository.saveTempVoiceSettings)(
    guild.id,
    {
      enabled: lobbyChannelId === null ? false : patch.enabled ?? current.enabled,
      lobbyChannelId,
      categoryId: patch.categoryId === void 0 ? current.categoryId : patch.categoryId,
      nameTemplate: patch.nameTemplate ?? current.nameTemplate,
      userLimit: patch.userLimit ?? current.userLimit
    },
    updatedBy
  );
  return readTempVoiceSettings(guild);
}
function parseNameTemplate(input) {
  const value = input.trim();
  if (value === "" || value.length > import_shared.TEMP_VOICE_LIMITS.maxTemplate) {
    throw new import_errors.UserFacingError(`Keep the name between 1 and ${String(import_shared.TEMP_VOICE_LIMITS.maxTemplate)} characters.`);
  }
  return value;
}
function parseUserLimit(input) {
  const trimmed = input.trim();
  const value = trimmed === "" ? 0 : Number(trimmed);
  if (!Number.isInteger(value) || value < 0 || value > import_shared.TEMP_VOICE_LIMITS.maxUserLimit) {
    throw new import_errors.UserFacingError(
      `Pick a whole number from 0 to ${String(import_shared.TEMP_VOICE_LIMITS.maxUserLimit)}, where 0 means no limit.`
    );
  }
  return value;
}
async function makeLobby(guild, updatedBy) {
  if (!botCanManage(guild)) throw new import_errors.UserFacingError("I need Manage Channels and Move Members to make a lobby.");
  const current = await readTempVoiceSettings(guild);
  const lobby = await guild.channels.create({
    name: import_shared.TEMP_VOICE_LOBBY_NAME,
    type: import_discord.ChannelType.GuildVoice,
    ...current.categoryId === null ? {} : { parent: current.categoryId },
    reason: "Join-to-create lobby made from the settings"
  }).catch((error) => {
    if (error instanceof import_discord.DiscordAPIError && error.code === import_discord.RESTJSONErrorCodes.MissingPermissions) {
      throw new import_errors.UserFacingError("Discord would not let me make a channel there. Check my permissions.");
    }
    throw error;
  });
  return applyTempVoiceSettings(guild, { lobbyChannelId: lobby.id }, updatedBy);
}
const lastMade = /* @__PURE__ */ new Map();
function tooSoon(guildId, userId, now) {
  const key = `${guildId}:${userId}`;
  const last = lastMade.get(key);
  if (last !== void 0 && now - last < import_tempVoice.MAKE_PAUSE_MS) return true;
  if (lastMade.size > 1e3) {
    for (const [entry, at] of lastMade) if (now - at >= import_tempVoice.MAKE_PAUSE_MS) lastMade.delete(entry);
  }
  lastMade.set(key, now);
  return false;
}
async function deleteChannel(guild, channelId, reason) {
  const channel = guild.channels.cache.get(channelId);
  await channel?.delete(reason).catch((error) => {
    if (!(error instanceof import_discord.DiscordAPIError && error.code === import_discord.RESTJSONErrorCodes.UnknownChannel)) throw error;
  });
  await (0, import_tempVoiceRepository.forgetTempChannel)(guild.id, channelId);
}
async function openTempChannel(client, guild, member, settings, now) {
  const owned = await (0, import_tempVoiceRepository.findOwnedTempChannel)(guild.id, member.id);
  if (owned !== null) {
    const existing = guild.channels.cache.get(owned.channelId);
    if (existing?.isVoiceBased() === true) {
      await member.voice.setChannel(existing).catch(() => void 0);
      return;
    }
    await (0, import_tempVoiceRepository.forgetTempChannel)(guild.id, owned.channelId);
  }
  if (tooSoon(guild.id, member.id, now)) return;
  if (!botCanManage(guild)) {
    client.logger.debug(
      { guildId: guild.id },
      "[TEMP_VOICE] Somebody joined the lobby, but I lack the permissions to make a channel."
    );
    return;
  }
  const lobby = settings.lobbyChannelId === null ? void 0 : guild.channels.cache.get(settings.lobbyChannelId);
  const parentId = settings.categoryId ?? lobby?.parentId ?? null;
  const channel = await guild.channels.create({
    name: (0, import_shared.tempChannelName)(settings.nameTemplate, member.displayName),
    type: import_discord.ChannelType.GuildVoice,
    ...parentId === null ? {} : { parent: parentId },
    ...settings.userLimit > 0 ? { userLimit: settings.userLimit } : {},
    reason: `Join-to-create channel for ${member.user.username}`
  });
  await (0, import_tempVoiceRepository.recordTempChannel)({ guildId: guild.id, channelId: channel.id, ownerId: member.id });
  await channel.permissionOverwrites.create(member.id, { ManageChannels: true }).catch(() => void 0);
  const moved = await member.voice.setChannel(channel).then(() => true).catch(() => false);
  if (!moved) await deleteChannel(guild, channel.id, "Its owner left before it was ready");
}
async function closeIfEmpty(guild, channelId) {
  const channel = guild.channels.cache.get(channelId);
  if (channel !== void 0 && (!channel.isVoiceBased() || channel.members.size > 0)) return;
  if (await (0, import_tempVoiceRepository.findTempChannel)(guild.id, channelId) === null) return;
  await deleteChannel(guild, channelId, "Its last member left");
}
async function handleVoiceChange(client, before, after, now = Date.now()) {
  const guild = after.guild;
  if (before.channelId !== null && before.channelId !== after.channelId) await closeIfEmpty(guild, before.channelId);
  if (client.paused || after.channelId === null || after.channelId === before.channelId) return;
  const member = after.member;
  if (member === null || member.user.bot) return;
  const settings = await (0, import_tempVoiceRepository.getTempVoiceSettings)(guild.id);
  if (settings?.enabled !== true || settings.lobbyChannelId !== after.channelId) return;
  await openTempChannel(client, guild, member, settings, now);
}
let sweptPast = null;
async function sweepTempChannels(client) {
  const records = await (0, import_tempVoiceRepository.listTempChannels)(import_tempVoice.SWEEP_BATCH, sweptPast);
  sweptPast = records.length < import_tempVoice.SWEEP_BATCH ? null : records.at(-1)?.id ?? null;
  for (const record of records) {
    const guild = client.guilds.cache.get(record.guildId);
    if (guild === void 0) continue;
    await closeIfEmpty(guild, record.channelId);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyTempVoiceSettings,
  handleVoiceChange,
  makeLobby,
  parseNameTemplate,
  parseUserLimit,
  readTempVoiceSettings,
  sweepTempChannels
});
//# sourceMappingURL=tempVoiceActions.util.js.map