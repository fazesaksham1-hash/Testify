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
var ping_command_exports = {};
__export(ping_command_exports, {
  default: () => ping_command_default
});
module.exports = __toCommonJS(ping_command_exports);
var import_command = require("../../core/command.js");
var import_discord = require("../../lib/discord/index.js");
var ping_command_default = (0, import_command.defineCommand)({
  name: "ping",
  description: "Checks the bot's latency.",
  category: "info",
  private: true,
  aliases: ["latency"],
  async run(interaction, client) {
    const sentAt = Date.now();
    await (0, import_discord.reply)(interaction, { embeds: [(0, import_discord.embed)({ category: "info", description: "Pinging\u2026" })] });
    const roundTrip = Date.now() - sentAt;
    await interaction.editReply({
      embeds: [
        (0, import_discord.embed)({
          category: "info",
          title: "\u{1F3D3} Pong",
          fields: [
            { name: "Gateway", value: `${Math.max(0, Math.round(client.ws.ping))}ms`, inline: true },
            { name: "Round trip", value: `${String(roundTrip)}ms`, inline: true }
          ]
        })
      ]
    });
  }
});
//# sourceMappingURL=ping.command.js.map