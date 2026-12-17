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
var iq_command_exports = {};
__export(iq_command_exports, {
  default: () => iq_command_default
});
module.exports = __toCommonJS(iq_command_exports);
var import_node_crypto = require("node:crypto");
var import_command = require("../../../core/command.js");
var import_discord = require("../../../lib/discord/index.js");
var iq_command_default = (0, import_command.defineCommand)({
  name: "iq",
  description: "Measures someone's totally scientific IQ.",
  category: "fun",
  cooldown: 3e3,
  options: [{ name: "user", description: "Whose IQ to measure. Defaults to you.", type: "user" }],
  async run(interaction) {
    const target = interaction.options.getUser("user") ?? interaction.user;
    const iq = (0, import_node_crypto.randomInt)(2, 201);
    const verdict = iq >= 120 ? "A genius. \u{1F9E0}" : iq <= 50 ? "Keep learning and growing. \u{1F4DA}" : "Comfortably average.";
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "fun",
          title: "IQ test",
          description: `${target}'s IQ is **${iq}**.
${verdict}`,
          thumbnail: target.displayAvatarURL(),
          footer: `Requested by ${interaction.user.username}`
        })
      ]
    });
  }
});
//# sourceMappingURL=iq.command.js.map