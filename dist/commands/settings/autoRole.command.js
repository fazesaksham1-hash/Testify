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
var autoRole_command_exports = {};
__export(autoRole_command_exports, {
  default: () => autoRole_command_default
});
module.exports = __toCommonJS(autoRole_command_exports);
var import_discord = require("discord.js");
var import_autoRole = require("../../buttons/autoRole.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_settings = require("../../lib/settings/index.js");
var autoRole_command_default = (0, import_command.defineCommand)({
  name: "auto-role",
  description: "Gives roles automatically to new members.",
  category: "settings",
  private: true,
  aliases: ["autorole", "join-roles"],
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageRoles],
  botPermissions: [import_discord.PermissionFlagsBits.ManageRoles],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const roleIds = await (0, import_autoRole.currentRoles)(guild.id);
    await (0, import_discord2.reply)(interaction, (0, import_settings.autoRolePanel)({ roleIds, unusable: (0, import_autoRole.unusableRoles)(guild, roleIds) }, interaction.user.id));
  }
});
//# sourceMappingURL=autoRole.command.js.map