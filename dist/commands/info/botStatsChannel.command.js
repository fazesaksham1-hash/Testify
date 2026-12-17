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
var botStatsChannel_command_exports = {};
__export(botStatsChannel_command_exports, {
  default: () => botStatsChannel_command_default
});
module.exports = __toCommonJS(botStatsChannel_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_info = require("../../lib/info/index.js");
var botStatsChannel_command_default = (0, import_command.defineCommand)({
  name: "bot-stats-channel",
  description: "Posts a self-updating bot statistics message in a channel.",
  category: "info",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  botPermissions: [import_discord.PermissionFlagsBits.SendMessages, import_discord.PermissionFlagsBits.EmbedLinks],
  subcommands: [
    {
      name: "set",
      description: "Choose the channel for the statistics message.",
      options: [
        {
          name: "channel",
          description: "The channel to post in.",
          type: "channel",
          required: true
        }
      ],
      async run(interaction, client) {
        const channel = (0, import_command.textChannelOption)(interaction, "channel");
        if (channel === null) throw new import_errors.UserFacingError("Pick a text channel I can send messages in.");
        (0, import_discord2.requirePostable)(channel, (0, import_language.readerLanguage)(interaction), [import_discord.PermissionFlagsBits.EmbedLinks]);
        await (0, import_info.postBotStats)(client, (0, import_command.inGuild)(interaction), channel.id, interaction.user.id);
        await (0, import_discord2.reply)(interaction, {
          embeds: [(0, import_discord2.successEmbed)(`Bot statistics will now be posted in ${channel}.`)]
        });
      }
    },
    {
      name: "remove",
      description: "Stop posting the statistics message.",
      async run(interaction, client) {
        if (!await (0, import_info.removeBotStats)(client, (0, import_command.inGuild)(interaction).id)) {
          throw new import_errors.UserFacingError("There is no statistics message configured here.");
        }
        await (0, import_discord2.reply)(interaction, {
          embeds: [(0, import_discord2.successEmbed)("The statistics message has been removed.")]
        });
      }
    }
  ]
});
//# sourceMappingURL=botStatsChannel.command.js.map