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
var announcements_util_exports = {};
__export(announcements_util_exports, {
  announcementMessage: () => announcementMessage,
  mentionProblem: () => mentionProblem,
  sendableChannel: () => sendableChannel
});
module.exports = __toCommonJS(announcements_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_embeds = require("../discord/embeds.util.js");
const TOKEN = { everyone: "@everyone", here: "@here" };
function mentionProblem(channel, guild, reader, mentions) {
  if (mentions === "none") return null;
  if (reader !== void 0 && !channel.permissionsFor(reader).has(import_discord.PermissionFlagsBits.MentionEveryone)) {
    return "You need the Mention Everyone permission in that channel to ping everybody.";
  }
  const me = guild.members.me;
  if (me === null || !channel.permissionsFor(me).has(import_discord.PermissionFlagsBits.MentionEveryone)) {
    return "I need the Mention Everyone permission in that channel to ping everybody.";
  }
  return null;
}
function announcementMessage(announcement) {
  const ping = announcement.mentions === "none" ? null : TOKEN[announcement.mentions];
  const allowedMentions = ping === null ? { parse: [] } : { parse: ["everyone"] };
  if (announcement.style === "text") {
    return {
      content: ping === null ? announcement.message : `${ping}
${announcement.message}`,
      allowedMentions
    };
  }
  return {
    ...ping === null ? {} : { content: ping },
    embeds: [
      (0, import_embeds.embed)({
        colour: announcement.colour ?? "#7289da",
        title: announcement.title ?? "Announcement",
        description: announcement.message,
        footer: `Posted by ${announcement.by.name}`,
        ...announcement.by.avatarUrl === null ? {} : { footerIcon: announcement.by.avatarUrl }
      })
    ],
    allowedMentions
  };
}
function sendableChannel(guild, channelId) {
  const channel = guild.channels.cache.get(channelId);
  if (channel?.isTextBased() !== true || !channel.isSendable()) {
    throw new import_errors.UserFacingError("Pick a text channel I can send messages in.");
  }
  return channel;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  announcementMessage,
  mentionProblem,
  sendableChannel
});
//# sourceMappingURL=announcements.util.js.map