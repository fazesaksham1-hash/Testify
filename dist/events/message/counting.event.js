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
var counting_event_exports = {};
__export(counting_event_exports, {
  default: () => counting_event_default
});
module.exports = __toCommonJS(counting_event_exports);
var import_theme = require("../../config/theme.js");
var import_message = require("../../core/message.js");
var import_countingRepository = require("../../database/repositories/countingRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
const JUDGE_ATTEMPTS = 3;
var counting_event_default = (0, import_message.defineMessageHandler)({
  name: "counting",
  order: 20,
  async run(message, client) {
    if (!message.guild) return;
    const guildId = message.guild.id;
    let settings = await (0, import_countingRepository.getCounting)(guildId);
    if (settings?.channelId !== message.channelId) return;
    const parsed = Number.parseInt(message.content.trim(), 10);
    if (Number.isNaN(parsed) || String(parsed) !== message.content.trim()) return;
    for (let attempt = 0; attempt < JUDGE_ATTEMPTS; attempt += 1) {
      const expected = settings.count + 1;
      if (parsed !== expected) {
        if (await (0, import_countingRepository.resetCount)(guildId, settings.count)) {
          await (0, import_discord.replyTemporarily)(
            client,
            message,
            (0, import_discord.errorEmbed)(
              `**${message.author.username}** broke the chain at **${(0, import_format.formatNumber)(settings.count)}**. The next number is **1**.`
            )
          );
          return true;
        }
      } else {
        const advanced = await (0, import_countingRepository.advanceCount)(guildId, expected, message.author.id);
        if (advanced) {
          await message.react(import_theme.theme.emoji.counting).catch(() => null);
          if (advanced.count >= advanced.maxCount) await celebrate(message, advanced.maxCount, guildId);
          return true;
        }
      }
      const fresh = await (0, import_countingRepository.getCounting)(guildId);
      if (fresh?.channelId !== message.channelId) return true;
      if (parsed === expected && fresh.count === settings.count && fresh.lastUserId === message.author.id) {
        await (0, import_discord.replyTemporarily)(client, message, (0, import_discord.errorEmbed)("You cannot count twice in a row."));
        return true;
      }
      settings = fresh;
    }
    return true;
  }
});
async function celebrate(message, maxCount, guildId) {
  await (0, import_countingRepository.resetCount)(guildId, maxCount);
  if (!message.channel.isSendable()) return;
  await message.channel.send({
    embeds: [
      (0, import_discord.embed)({
        category: "settings",
        title: "Goal reached",
        description: `**${message.author.username}** counted all the way to **${(0, import_format.formatNumber)(maxCount)}**. The counter has been reset.`
      })
    ]
  });
}
//# sourceMappingURL=counting.event.js.map