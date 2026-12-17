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
var channels_util_exports = {};
__export(channels_util_exports, {
  ageRestricted: () => ageRestricted,
  canPostIn: () => canPostIn,
  canPostInChannel: () => canPostInChannel,
  memberMissingToPost: () => memberMissingToPost,
  missingToPost: () => missingToPost,
  readerSees: () => readerSees,
  requirePostable: () => requirePostable
});
module.exports = __toCommonJS(channels_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
function postingNeeds(channel, also) {
  return [
    import_discord.PermissionFlagsBits.ViewChannel,
    channel.isThread() ? import_discord.PermissionFlagsBits.SendMessagesInThreads : import_discord.PermissionFlagsBits.SendMessages,
    ...also
  ];
}
function missingToPost(channel, also = []) {
  const needs = postingNeeds(channel, also);
  const me = channel.guild.members.me;
  return me === null ? new import_discord.PermissionsBitField(needs).toArray() : channel.permissionsFor(me).missing(needs);
}
function memberMissingToPost(channel, member) {
  return channel.permissionsFor(member).missing(postingNeeds(channel, []));
}
function canPostIn(guild, channelId) {
  const channel = guild.channels.cache.get(channelId);
  return channel === void 0 ? false : canPostInChannel(guild, channel);
}
function canPostInChannel(guild, channel) {
  const me = guild.members.me;
  return me !== null && channel.isTextBased() && channel.permissionsFor(me).has(postingNeeds(channel, []));
}
function requirePostable(channel, language, also = []) {
  const missing = missingToPost(channel, also);
  if (missing.length > 0) {
    throw new import_errors.UserFacingError(
      (0, import_language.say)(language, "iNeedIn", { channel: channel.toString(), permissions: (0, import_language.permissionList)(language, missing) })
    );
  }
}
function readerSees(channel, reader) {
  return reader === void 0 || channel.permissionsFor(reader).has(import_discord.PermissionFlagsBits.ViewChannel);
}
function ageRestricted(channel) {
  const judged = channel?.isThread() ? channel.parent : channel;
  return judged !== null && "nsfw" in judged && judged.nsfw;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ageRestricted,
  canPostIn,
  canPostInChannel,
  memberMissingToPost,
  missingToPost,
  readerSees,
  requirePostable
});
//# sourceMappingURL=channels.util.js.map