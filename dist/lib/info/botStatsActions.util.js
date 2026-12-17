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
var botStatsActions_util_exports = {};
__export(botStatsActions_util_exports, {
  postBotStats: () => postBotStats,
  readBotStats: () => readBotStats,
  removeBotStats: () => removeBotStats
});
module.exports = __toCommonJS(botStatsActions_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_botStatsRepository = require("../../database/repositories/botStatsRepository.js");
var import_channels = require("../discord/channels.util.js");
var import_statsEmbed = require("./statsEmbed.util.js");
async function readBotStats(guildId) {
  return { channelId: (await (0, import_botStatsRepository.getFixedStats)(guildId))?.channelId ?? null };
}
async function takeDown(client, posted) {
  const channel = await client.channels.fetch(posted.channelId).catch(() => null);
  if (channel?.isTextBased() === true) await channel.messages.delete(posted.messageId).catch(() => null);
}
async function postBotStats(client, guild, channelId, userId) {
  const channel = await guild.channels.fetch(channelId).catch(() => null);
  if (channel?.isTextBased() !== true || !channel.isSendable()) {
    throw new import_errors.UserFacingError("Pick a text channel I can send messages in.");
  }
  (0, import_channels.requirePostable)(channel, "en", [import_discord.PermissionFlagsBits.EmbedLinks]);
  const previous = await (0, import_botStatsRepository.getFixedStats)(guild.id);
  const message = await channel.send({ embeds: [(0, import_statsEmbed.botStatsEmbed)(client)] });
  await (0, import_botStatsRepository.setFixedStats)(guild.id, channel.id, message.id, userId);
  if (previous !== null && previous.messageId !== message.id) await takeDown(client, previous);
  return { channelId: channel.id };
}
async function removeBotStats(client, guildId) {
  const posted = await (0, import_botStatsRepository.getFixedStats)(guildId);
  if (posted === null) return false;
  await takeDown(client, posted);
  await (0, import_botStatsRepository.removeFixedStats)(guildId);
  return true;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  postBotStats,
  readBotStats,
  removeBotStats
});
//# sourceMappingURL=botStatsActions.util.js.map