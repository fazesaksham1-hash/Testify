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
var role_command_exports = {};
__export(role_command_exports, {
  default: () => role_command_default
});
module.exports = __toCommonJS(role_command_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var role_command_default = (0, import_command.defineCommand)({
  name: "role",
  description: "Adds or removes a role from a member.",
  category: "moderation",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageRoles],
  botPermissions: [import_discord.PermissionFlagsBits.ManageRoles],
  subcommands: [
    {
      name: "add",
      description: "Gives a role to a member.",
      options: [
        { name: "user", description: "Who to give the role to.", type: "user", required: true },
        { name: "role", description: "The role to add.", type: "role", required: true }
      ],
      run: (interaction) => apply(interaction, "add")
    },
    {
      name: "remove",
      description: "Takes a role away from a member.",
      options: [
        { name: "user", description: "Who to take the role from.", type: "user", required: true },
        { name: "role", description: "The role to remove.", type: "role", required: true }
      ],
      run: (interaction) => apply(interaction, "remove")
    }
  ]
});
async function apply(interaction, mode) {
  const guild = (0, import_command.inGuild)(interaction);
  const moderator = (0, import_command.asMember)(interaction);
  const target = interaction.options.getUser("user", true);
  const role = (0, import_command.roleOption)(interaction, "role");
  if (!role) throw new import_errors.UserFacingError("I could not find that role.");
  if (role.managed) throw new import_errors.UserFacingError("That role is managed by an integration and cannot be assigned.");
  if (moderator.id !== guild.ownerId && role.position >= moderator.roles.highest.position) {
    throw new import_errors.UserFacingError("That role is equal to or higher than your own.");
  }
  const me = guild.members.me;
  if (me && role.position >= me.roles.highest.position) {
    throw new import_errors.UserFacingError("That role is higher than mine, so I cannot assign it.");
  }
  const member = await guild.members.fetch(target.id).catch(() => null);
  if (!member) throw new import_errors.UserFacingError(import_strings.strings.moderation.memberNotFound);
  const hasRole = member.roles.cache.has(role.id);
  if (mode === "add" && hasRole) throw new import_errors.UserFacingError(`${target} already has ${role}.`);
  if (mode === "remove" && !hasRole) throw new import_errors.UserFacingError(`${target} does not have ${role}.`);
  if (mode === "add") await member.roles.add(role, `Added by ${interaction.user.username}`);
  else await member.roles.remove(role, `Removed by ${interaction.user.username}`);
  await (0, import_discord2.reply)(interaction, {
    embeds: [(0, import_discord2.successEmbed)(mode === "add" ? `Added ${role} to ${target}.` : `Removed ${role} from ${target}.`)]
  });
}
//# sourceMappingURL=role.command.js.map