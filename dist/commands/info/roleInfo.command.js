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
var roleInfo_command_exports = {};
__export(roleInfo_command_exports, {
  default: () => roleInfo_command_default
});
module.exports = __toCommonJS(roleInfo_command_exports);
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var roleInfo_command_default = (0, import_command.defineCommand)({
  name: "role-info",
  description: "Shows information about a role.",
  category: "info",
  private: true,
  guildOnly: true,
  options: [{ name: "role", description: "The role to look up.", type: "role", required: true }],
  async run(interaction) {
    const role = (0, import_command.roleOption)(interaction, "role");
    if (!role) throw new import_errors.UserFacingError("I could not find that role in this server.");
    if (role.name === "@everyone") throw new import_errors.UserFacingError("The `@everyone` role has no useful information.");
    const permissions = role.permissions.toArray();
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          colour: role.colors.primaryColor === 0 ? void 0 : role.hexColor,
          category: "info",
          title: `Role: ${role.name}`,
          fields: [
            { name: "Colour", value: role.hexColor, inline: true },
            { name: "Position", value: String(role.position), inline: true },
            { name: "Members", value: (0, import_format.formatNumber)(role.members.size), inline: true },
            { name: "Mentionable", value: role.mentionable ? "Yes" : "No", inline: true },
            { name: "Hoisted", value: role.hoist ? "Yes" : "No", inline: true },
            { name: "Managed", value: role.managed ? "Yes" : "No", inline: true },
            { name: "Created", value: (0, import_format.discordTime)(role.createdAt, "R") },
            {
              name: `Permissions (${permissions.length})`,
              value: (0, import_format.truncate)(permissions.map(import_format.humanisePermission).join(", ") || "None", 1e3)
            }
          ],
          footer: `Role ID: ${role.id}`
        })
      ]
    });
  }
});
//# sourceMappingURL=roleInfo.command.js.map