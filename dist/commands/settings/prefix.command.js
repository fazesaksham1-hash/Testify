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
var prefix_command_exports = {};
__export(prefix_command_exports, {
  default: () => prefix_command_default
});
module.exports = __toCommonJS(prefix_command_exports);
var import_discord = require("discord.js");
var import_prefixSetup = require("../../buttons/prefixSetup.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_settings = require("../../lib/settings/index.js");
var prefix_command_default = (0, import_command.defineCommand)({
  name: "prefix",
  description: "Shows and changes the prefix for text commands.",
  category: "settings",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    await (0, import_discord2.reply)(interaction, (0, import_settings.prefixPanel)(await (0, import_prefixSetup.prefixState)(guild.id), interaction.user.id));
  }
});
//# sourceMappingURL=prefix.command.js.map