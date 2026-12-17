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
var mentionReply_event_exports = {};
__export(mentionReply_event_exports, {
  default: () => mentionReply_event_default
});
module.exports = __toCommonJS(mentionReply_event_exports);
var import_instance = require("../../config/instance.js");
var import_brand = require("../../core/brand.js");
var import_message = require("../../core/message.js");
var import_prefixRepository = require("../../database/repositories/prefixRepository.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord = require("../../lib/discord/index.js");
var mentionReply_event_default = (0, import_message.defineMessageHandler)({
  name: "mentionReply",
  order: 5,
  async run(message, client) {
    const botId = client.user?.id;
    if (botId === void 0) return;
    if (!new RegExp(`^<@!?${botId}>$`).test(message.content.trim())) return;
    const prefix = message.guild === null ? (0, import_instance.instanceConfig)().defaultPrefix : await (0, import_prefixRepository.getPrefix)(message.guild.id);
    await message.reply({
      embeds: [
        (0, import_discord.embed)({
          category: "info",
          title: `Hello, I am ${(0, import_brand.botName)()}`,
          description: `My prefix here is \`${prefix}\`.

Use \`/help\` or \`${prefix}help\` to see everything I can do.`,
          thumbnail: client.user?.displayAvatarURL()
        })
      ],
      components: [(0, import_discord.row)(...(0, import_bot.projectLinkButtons)("Support"))]
    });
    return true;
  }
});
//# sourceMappingURL=mentionReply.event.js.map