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
var channelTools_util_exports = {};
__export(channelTools_util_exports, {
  isLocked: () => isLocked,
  readChannelTools: () => readChannelTools,
  setLocked: () => setLocked,
  setSlowmode: () => setSlowmode,
  textChannelOf: () => textChannelOf,
  toolChannel: () => toolChannel
});
module.exports = __toCommonJS(channelTools_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_channels = require("../discord/channels.util.js");
var import_moderationActions = require("./moderationActions.util.js");
function isLocked(channel, guild) {
  if (!("permissionOverwrites" in channel)) return false;
  return channel.permissionOverwrites.cache.get(guild.id)?.deny.has(import_discord.PermissionFlagsBits.SendMessages) === true;
}
async function setLocked(channel, guild, locked, reason) {
  if (!("permissionOverwrites" in channel)) {
    throw new import_errors.UserFacingError(`That channel cannot be ${locked ? "locked" : "unlocked"}.`);
  }
  await channel.permissionOverwrites.edit(
    guild.roles.everyone,
    { SendMessages: locked ? false : null },
    { reason: (0, import_moderationActions.auditReason)(reason) }
  );
}
async function setSlowmode(channel, seconds, reason) {
  if (!("setRateLimitPerUser" in channel)) throw new import_errors.UserFacingError("That channel does not support slowmode.");
  await channel.setRateLimitPerUser(seconds, (0, import_moderationActions.auditReason)(reason));
}
function toolChannel(channel, guild, reader) {
  const me = guild.members.me;
  const readerMay = reader === void 0 || channel.permissionsFor(reader).has([import_discord.PermissionFlagsBits.ViewChannel, import_discord.PermissionFlagsBits.ManageChannels]);
  const botMay = (flag) => me !== null && channel.permissionsFor(me).has(flag);
  return {
    id: channel.id,
    name: channel.name,
    category: channel.parent?.name ?? null,
    locked: isLocked(channel, guild),
    slowmodeSeconds: channel.rateLimitPerUser,
    canLock: readerMay && botMay(import_discord.PermissionFlagsBits.ManageRoles),
    canSlow: readerMay && botMay(import_discord.PermissionFlagsBits.ManageChannels)
  };
}
function textChannelOf(guild, channelId, reader) {
  const channel = guild.channels.cache.get(channelId);
  if (channel?.type !== import_discord.ChannelType.GuildText || !(0, import_channels.readerSees)(channel, reader)) {
    throw new import_errors.UserFacingError("That is not a text channel in this server.");
  }
  return channel;
}
function readChannelTools(guild, reader) {
  const channels = [...guild.channels.cache.values()].filter(
    (channel) => channel.type === import_discord.ChannelType.GuildText && (0, import_channels.readerSees)(channel, reader)
  );
  channels.sort((a, b) => (a.parent?.position ?? -1) - (b.parent?.position ?? -1) || a.rawPosition - b.rawPosition);
  return { channels: channels.map((channel) => toolChannel(channel, guild, reader)) };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  isLocked,
  readChannelTools,
  setLocked,
  setSlowmode,
  textChannelOf,
  toolChannel
});
//# sourceMappingURL=channelTools.util.js.map