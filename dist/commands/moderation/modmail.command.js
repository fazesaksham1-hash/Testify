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
var modmail_command_exports = {};
__export(modmail_command_exports, {
  default: () => modmail_command_default
});
module.exports = __toCommonJS(modmail_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_modmailRepository = require("../../database/repositories/modmailRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_modmail = require("../../lib/modmail/index.js");
var modmail_command_default = (0, import_command.defineCommand)({
  name: import_modmail.MODMAIL_COMMAND,
  description: "Lets members write privately to the server's staff, in threads only staff can see.",
  category: "moderation",
  guildOnly: true,
  subcommands: [
    {
      name: "open",
      description: "Writes to this server's staff. Their replies come to you in a direct message.",
      private: true,
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const settings = await (0, import_modmail.readModmailSettings)(guild);
        if (!settings.enabled) throw new import_errors.UserFacingError("This server does not take mod mail.");
        await (0, import_discord2.reply)(interaction, (0, import_modmail.writePanel)(guild.name, guild.id, interaction.user.id));
      }
    },
    {
      name: "close",
      description: "Closes the mod mail conversation in this thread.",
      permissions: [import_discord.PermissionFlagsBits.ManageMessages],
      async run(interaction, client) {
        const guild = (0, import_command.inGuild)(interaction);
        const conversation = interaction.channel?.isThread() === true ? await (0, import_modmailRepository.conversationByThread)(interaction.channel.id) : null;
        if (conversation?.guildId !== guild.id) {
          throw new import_errors.UserFacingError("Run this inside an open mod mail thread.");
        }
        await (0, import_modmail.closeModmail)(
          client,
          guild.id,
          conversation.id,
          { id: interaction.user.id, name: interaction.user.username },
          "staff"
        );
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)("\u{1F512} Closed. They have been told.")] });
      }
    },
    {
      name: "settings",
      description: "Picks where mod mail threads go, who is pinged and how replies are signed.",
      private: true,
      permissions: [import_discord.PermissionFlagsBits.ManageGuild],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        await (0, import_discord2.reply)(interaction, (0, import_modmail.modmailSettingsPanel)(await (0, import_modmail.readModmailSettings)(guild), interaction.user.id));
      }
    }
  ]
});
//# sourceMappingURL=modmail.command.js.map