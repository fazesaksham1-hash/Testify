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
var roleMenu_command_exports = {};
__export(roleMenu_command_exports, {
  default: () => roleMenu_command_default
});
module.exports = __toCommonJS(roleMenu_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_roleMenuRepository = require("../../database/repositories/roleMenuRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_roles = require("../../lib/roles/index.js");
var roleMenu_command_default = (0, import_command.defineCommand)({
  name: "role-menu",
  description: "Posts menus members pick their own roles from.",
  category: "settings",
  private: true,
  aliases: ["rolemenu", "self-roles", "selfroles"],
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageRoles],
  botPermissions: [import_discord.PermissionFlagsBits.ManageRoles],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    await (0, import_discord2.reply)(interaction, (0, import_roles.roleMenuHub)(await (0, import_roleMenuRepository.listRoleMenus)(guild.id), interaction.user.id));
  }
});
//# sourceMappingURL=roleMenu.command.js.map