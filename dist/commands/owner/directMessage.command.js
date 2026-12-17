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
var directMessage_command_exports = {};
__export(directMessage_command_exports, {
  default: () => directMessage_command_default
});
module.exports = __toCommonJS(directMessage_command_exports);
var import_brand = require("../../core/brand.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord = require("../../lib/discord/index.js");
var directMessage_command_default = (0, import_command.defineCommand)({
  name: "dm",
  description: "Sends a direct message through the bot.",
  category: "owner",
  private: true,
  ownerOnly: true,
  options: [
    { name: "user", description: "Who to message.", type: "user", required: true },
    { name: "message", description: "What to say.", type: "string", required: true, maxLength: 1800 }
  ],
  async run(interaction) {
    const target = interaction.options.getUser("user", true);
    const content = interaction.options.getString("message", true);
    try {
      await target.send({
        embeds: [
          (0, import_discord.embed)({
            category: "owner",
            title: `A message from ${(0, import_brand.botName)()}`,
            description: content,
            footer: `Sent by ${interaction.user.username}`
          })
        ]
      });
    } catch {
      throw new import_errors.UserFacingError("I could not send them a direct message. Their DMs are probably closed.");
    }
    await (0, import_discord.reply)(interaction, {
      embeds: [(0, import_discord.successEmbed)(`Message delivered to ${target}.`)]
    });
  }
});
//# sourceMappingURL=directMessage.command.js.map