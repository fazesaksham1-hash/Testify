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
var antiLink_command_exports = {};
__export(antiLink_command_exports, {
  default: () => antiLink_command_default
});
module.exports = __toCommonJS(antiLink_command_exports);
var import_discord = require("discord.js");
var import_antiLink = require("../../buttons/antiLink.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var antiLink_command_default = (0, import_command.defineCommand)({
  name: "anti-link",
  description: "Deletes links posted by members without the bypass permission.",
  category: "settings",
  private: true,
  aliases: ["antilink", "link-filter"],
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  botPermissions: [import_discord.PermissionFlagsBits.ManageMessages],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    await (0, import_discord2.reply)(interaction, (0, import_moderation.antiLinkPanel)(await (0, import_antiLink.antiLinkState)(guild.id), interaction.user.id));
  }
});
//# sourceMappingURL=antiLink.command.js.map