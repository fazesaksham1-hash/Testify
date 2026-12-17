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
var ban_command_exports = {};
__export(ban_command_exports, {
  default: () => ban_command_default
});
module.exports = __toCommonJS(ban_command_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_theme = require("../../config/theme.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var ban_command_default = (0, import_command.defineCommand)({
  name: "ban",
  description: "Bans a user from the server.",
  category: "moderation",
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.BanMembers],
  botPermissions: [import_discord.PermissionFlagsBits.BanMembers],
  options: [
    { name: "user", description: "The user to ban.", type: "user", required: true },
    { name: "reason", description: "Why they are being banned.", type: "string" },
    {
      name: "delete-days",
      description: "Days of their messages to delete (0-7).",
      type: "integer",
      min: 0,
      max: 7
    }
  ],
  async run(interaction, client) {
    const guild = (0, import_command.inGuild)(interaction);
    const target = interaction.options.getUser("user", true);
    const reason = interaction.options.getString("reason") ?? import_moderation.DEFAULT_REASON;
    const deleteDays = interaction.options.getInteger("delete-days") ?? 0;
    if (target.id === client.user?.id) throw new import_errors.UserFacingError(import_strings.strings.moderation.botTarget);
    if (target.id === interaction.user.id) throw new import_errors.UserFacingError(import_strings.strings.moderation.selfTarget);
    const member = await guild.members.fetch(target.id).catch(() => null);
    if (member) (0, import_moderation.assertModeratable)(interaction, member);
    const { notified: delivered } = await (0, import_moderation.banUser)(
      guild,
      target,
      member,
      (0, import_moderation.moderatorOf)(interaction.user),
      reason,
      deleteDays
    );
    await (0, import_discord2.reply)(interaction, {
      embeds: [
        (0, import_moderation.actionEmbed)({
          action: "User banned",
          emoji: import_theme.theme.emoji.moderation,
          guild,
          target,
          moderator: interaction.user,
          reason,
          extra: [
            {
              name: "Messages deleted",
              value: deleteDays === 0 ? "None" : `The last ${deleteDays === 1 ? "day" : `${String(deleteDays)} days`}`,
              inline: true
            },
            { name: "Notified", value: delivered ? "Yes" : "No", inline: true }
          ]
        })
      ]
    });
  }
});
//# sourceMappingURL=ban.command.js.map