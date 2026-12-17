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
var channelPick_util_exports = {};
__export(channelPick_util_exports, {
  pickedChannelId: () => pickedChannelId,
  requireSendable: () => requireSendable
});
module.exports = __toCommonJS(channelPick_util_exports);
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_channels = require("./channels.util.js");
async function pickedChannelId(interaction, guild) {
  if (!interaction.isChannelSelectMenu()) return null;
  const [channelId] = interaction.values;
  if (channelId === void 0) return null;
  const channel = await requireSendable(guild, channelId, (0, import_language.readerLanguage)(interaction));
  const chooser = await guild.members.fetch(interaction.user.id).catch(() => null);
  if (chooser === null || (0, import_channels.memberMissingToPost)(channel, chooser).length > 0) {
    throw new import_errors.UserFacingError("Pick a channel you can post in yourself.");
  }
  return channelId;
}
async function requireSendable(guild, channelId, language = "en") {
  const channel = await guild.channels.fetch(channelId).catch(() => null);
  if (channel?.isSendable() !== true || !channel.isTextBased()) {
    throw new import_errors.UserFacingError("I cannot post in that channel. Pick one I can send messages to.");
  }
  (0, import_channels.requirePostable)(channel, language);
  return channel;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  pickedChannelId,
  requireSendable
});
//# sourceMappingURL=channelPick.util.js.map