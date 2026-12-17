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
var logFields_util_exports = {};
__export(logFields_util_exports, {
  logAuthor: () => logAuthor,
  loggedChannel: () => loggedChannel,
  loggedChannelText: () => loggedChannelText,
  loggedGuild: () => loggedGuild,
  loggedGuildText: () => loggedGuildText,
  loggedOptionsText: () => loggedOptionsText,
  loggedUser: () => loggedUser,
  loggedUserText: () => loggedUserText,
  placeFields: () => placeFields
});
module.exports = __toCommonJS(logFields_util_exports);
var import_discord = require("discord.js");
var import_format = require("../format/format.util.js");
function loggedUser(user) {
  return {
    id: user.id,
    username: user.username,
    displayName: user.globalName ?? user.username,
    avatarUrl: user.displayAvatarURL(),
    createdAt: Number(import_discord.SnowflakeUtil.timestampFrom(user.id)),
    bot: user.bot
  };
}
function loggedGuild(guild) {
  return guild === null ? null : { id: guild.id, name: guild.name, iconUrl: guild.iconURL() };
}
function logAuthor(user) {
  const name = user.displayName === user.username ? `@${user.username}` : `${user.displayName} (@${user.username})`;
  return { name: `${name}${user.bot ? " \xB7 bot" : ""}`, iconURL: user.avatarUrl };
}
function loggedUserText(user) {
  return `<@${user.id}>
**@${(0, import_format.escapeMarkdown)(user.username)}**
\`${user.id}\`
-# Account made ${(0, import_format.discordTime)(user.createdAt, "R")}`;
}
function loggedGuildText(guild) {
  return guild === null ? "Direct message" : `**${(0, import_format.escapeMarkdown)(guild.name ?? "Unknown")}**
\`${guild.id}\``;
}
function loggedChannelText(channel) {
  if (channel === null) return "Direct message";
  return `${channel.name === null ? "Unknown channel" : `**#${(0, import_format.escapeMarkdown)(channel.name)}**`}
\`${channel.id}\``;
}
function loggedOptionsText(options) {
  return options.map(
    ({ name, value }) => `\`${name}\` ${value === null ? "*not logged*" : (0, import_format.escapeMarkdown)((0, import_format.truncate)(value.replace(/\s+/g, " "), 200))}`
  ).join("\n");
}
function loggedChannel(channel, fallbackId) {
  if (channel !== null) {
    const name = "name" in channel && typeof channel.name === "string" ? channel.name : null;
    return { id: channel.id, name };
  }
  return fallbackId === null ? null : { id: fallbackId, name: null };
}
function placeFields(place) {
  return [
    { name: "Server", value: loggedGuildText(loggedGuild(place.guild)), inline: true },
    {
      name: "Channel",
      value: loggedChannelText(place.guild === null ? null : loggedChannel(place.channel, null)),
      inline: true
    }
  ];
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  logAuthor,
  loggedChannel,
  loggedChannelText,
  loggedGuild,
  loggedGuildText,
  loggedOptionsText,
  loggedUser,
  loggedUserText,
  placeFields
});
//# sourceMappingURL=logFields.util.js.map