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
var permissions_command_exports = {};
__export(permissions_command_exports, {
  default: () => permissions_command_default
});
module.exports = __toCommonJS(permissions_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var permissions_command_default = (0, import_command.defineCommand)({
  name: "permissions",
  description: "Lists the permissions a member has in this server.",
  category: "info",
  private: true,
  guildOnly: true,
  options: [{ name: "user", description: "The member to inspect. Defaults to you.", type: "user" }],
  async run(interaction) {
    const target = interaction.options.getUser("user") ?? interaction.user;
    const member = interaction.guild ? await interaction.guild.members.fetch(target.id).catch(() => null) : null;
    if (!member) throw new import_errors.UserFacingError("That member is not in this server.");
    const all = Object.keys(import_discord.PermissionFlagsBits);
    const granted = all.filter((flag) => member.permissions.has(import_discord.PermissionFlagsBits[flag]));
    const denied = all.filter((flag) => !member.permissions.has(import_discord.PermissionFlagsBits[flag]));
    const format = (flags) => flags.length > 0 ? flags.map((flag) => `\`${(0, import_format.humanisePermission)(flag)}\``).join(", ") : "None";
    await (0, import_discord2.reply)(interaction, {
      embeds: [
        (0, import_discord2.embed)({
          category: "info",
          title: `Permissions for ${member.displayName}`,
          fields: [
            { name: `\u2705 Granted (${granted.length})`, value: format(granted) },
            { name: `\u274C Denied (${denied.length})`, value: format(denied) }
          ],
          thumbnail: target.displayAvatarURL(),
          footer: `${target.username} \u2022 ${target.id}`
        })
      ]
    });
  }
});
//# sourceMappingURL=permissions.command.js.map