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
var oogway_command_exports = {};
__export(oogway_command_exports, {
  default: () => oogway_command_default
});
module.exports = __toCommonJS(oogway_command_exports);
var import_strings = require("../../../config/strings.js");
var import_command = require("../../../core/command.js");
var import_errors = require("../../../core/errors.js");
var import_discord = require("../../../lib/discord/index.js");
var import_moderation = require("../../../lib/moderation/index.js");
var oogway_command_default = (0, import_command.defineCommand)({
  name: "master-oogway",
  description: "Shares a piece of Oogway's wisdom.",
  category: "fun",
  cooldown: 5e3,
  options: [
    {
      name: "quote",
      description: "The wisdom to share.",
      type: "string",
      required: true,
      maxLength: 200
    }
  ],
  async run(interaction) {
    const quote = interaction.options.getString("quote", true).trim();
    if ((0, import_moderation.containsProfanity)(quote)) throw new import_errors.UserFacingError(import_strings.strings.generic.profanity);
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "fun",
          title: "\u{1F422} Master Oogway's wisdom",
          description: `> *"${quote}"*
> \u2014 Master Oogway`,
          footer: `Requested by ${interaction.user.username}`,
          footerIcon: interaction.user.displayAvatarURL()
        })
      ]
    });
  }
});
//# sourceMappingURL=oogway.command.js.map