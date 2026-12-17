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
var unmute_command_exports = {};
__export(unmute_command_exports, {
  default: () => unmute_command_default
});
module.exports = __toCommonJS(unmute_command_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_theme = require("../../config/theme.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var unmute_command_default = (0, import_command.defineCommand)({
  name: "unmute",
  description: "Removes a member's timeout.",
  category: "moderation",
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ModerateMembers],
  botPermissions: [import_discord.PermissionFlagsBits.ModerateMembers],
  options: [
    { name: "user", description: "The member whose timeout to lift.", type: "user", required: true },
    { name: "reason", description: "Why the timeout is being lifted.", type: "string" }
  ],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const target = interaction.options.getUser("user", true);
    const reason = interaction.options.getString("reason") ?? import_moderation.DEFAULT_REASON;
    const member = await guild.members.fetch(target.id).catch(() => null);
    if (!member) throw new import_errors.UserFacingError(import_strings.strings.moderation.memberNotFound);
    (0, import_moderation.assertModeratable)(interaction, member);
    const { notified: delivered } = await (0, import_moderation.removeTimeout)(guild, member, (0, import_moderation.moderatorOf)(interaction.user), reason);
    await (0, import_discord2.reply)(interaction, {
      embeds: [
        (0, import_moderation.actionEmbed)({
          action: "Timeout removed",
          emoji: import_theme.theme.emoji.success,
          guild,
          target,
          moderator: interaction.user,
          reason,
          extra: [{ name: "Notified", value: delivered ? "Yes" : "No", inline: true }]
        })
      ]
    });
  }
});
//# sourceMappingURL=unmute.command.js.map