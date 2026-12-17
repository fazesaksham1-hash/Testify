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
var counting_command_exports = {};
__export(counting_command_exports, {
  default: () => counting_command_default
});
module.exports = __toCommonJS(counting_command_exports);
var import_discord = require("discord.js");
var import_counting = require("../../buttons/counting.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_settings = require("../../lib/settings/index.js");
var counting_command_default = (0, import_command.defineCommand)({
  name: "counting",
  description: "Runs the counting game in a channel.",
  category: "settings",
  private: true,
  aliases: ["count"],
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  botPermissions: [import_discord.PermissionFlagsBits.SendMessages],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    await (0, import_discord2.reply)(interaction, (0, import_settings.countingPanel)(await (0, import_counting.countingState)(guild.id), interaction.user.id));
  }
});
//# sourceMappingURL=counting.command.js.map