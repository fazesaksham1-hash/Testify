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
var treasureDrops_event_exports = {};
__export(treasureDrops_event_exports, {
  default: () => treasureDrops_event_default
});
module.exports = __toCommonJS(treasureDrops_event_exports);
var import_node_crypto = require("node:crypto");
var import_message = require("../../core/message.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_treasureRepository = require("../../database/repositories/treasureRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
const states = /* @__PURE__ */ new Map();
var treasureDrops_event_default = (0, import_message.defineMessageHandler)({
  name: "treasureDrops",
  order: 70,
  async run(message) {
    if (!message.guild) return;
    const config = await (0, import_treasureRepository.getTreasureConfig)(message.guild.id);
    if (!config?.isEnabled) return;
    const state = states.get(message.guild.id) ?? {
      messagesUntilDrop: (0, import_node_crypto.randomInt)(config.minMessages, config.maxMessages + 1),
      lastDropAt: 0
    };
    state.messagesUntilDrop -= 1;
    if (state.messagesUntilDrop > 0 || Date.now() - state.lastDropAt < config.cooldownMs) {
      states.set(message.guild.id, state);
      return;
    }
    states.set(message.guild.id, {
      messagesUntilDrop: (0, import_node_crypto.randomInt)(config.minMessages, config.maxMessages + 1),
      lastDropAt: Date.now()
    });
    const amount = (0, import_node_crypto.randomInt)(config.minAmount, config.maxAmount + 1);
    await (0, import_economyRepository.adjustWallet)(message.guild.id, message.author.id, amount);
    if (!message.channel.isSendable()) return;
    await message.channel.send({
      embeds: [
        (0, import_discord.embed)({
          category: "economy",
          title: "\u{1F4B0} Treasure found",
          description: `${message.author} stumbled across **${(0, import_format.formatNumber)(amount)}** and pocketed it.`
        })
      ]
    });
  }
});
//# sourceMappingURL=treasureDrops.event.js.map