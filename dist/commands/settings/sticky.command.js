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
var sticky_command_exports = {};
__export(sticky_command_exports, {
  default: () => sticky_command_default
});
module.exports = __toCommonJS(sticky_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_stickyRepository = require("../../database/repositories/stickyRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var sticky_command_default = (0, import_command.defineCommand)({
  name: "sticky-message",
  description: "Keeps a message pinned to the bottom of a channel.",
  category: "settings",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  botPermissions: [import_discord.PermissionFlagsBits.SendMessages, import_discord.PermissionFlagsBits.ManageMessages],
  subcommands: [
    {
      name: "setup",
      description: "Set the sticky message for a channel.",
      options: [
        {
          name: "channel",
          description: "The channel to stick the message in.",
          type: "channel",
          required: true
        },
        {
          name: "message",
          description: "The message to keep visible.",
          type: "string",
          required: true,
          maxLength: 1500
        },
        {
          name: "cap",
          description: "How many messages before it reposts (1-50).",
          type: "integer",
          required: true,
          min: 1,
          max: 50
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const channel = (0, import_command.textChannelOption)(interaction, "channel");
        if (!channel?.isTextBased() || !channel.isSendable()) {
          throw new import_errors.UserFacingError("Pick a text channel I can send messages in.");
        }
        (0, import_discord2.requirePostable)(channel, (0, import_language.readerLanguage)(interaction), [import_discord.PermissionFlagsBits.EmbedLinks]);
        const message = interaction.options.getString("message", true);
        await (0, import_stickyRepository.setSticky)(guild.id, channel.id, message, interaction.options.getInteger("cap", true));
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Sticky message set for ${channel}.`)] });
      }
    },
    {
      name: "disable",
      description: "Remove the sticky message from a channel.",
      options: [
        {
          name: "channel",
          description: "The channel to clear.",
          type: "channel",
          required: true
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const channel = (0, import_command.textChannelOption)(interaction, "channel");
        if (!channel) throw new import_errors.UserFacingError("I could not find that channel.");
        const removed = await (0, import_stickyRepository.removeSticky)(guild.id, channel.id);
        if (!removed) throw new import_errors.UserFacingError("There is no sticky message in that channel.");
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Sticky message removed from ${channel}.`)] });
      }
    },
    {
      name: "check",
      description: "List the active sticky messages.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const all = await (0, import_stickyRepository.listSticky)(guild.id);
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "settings",
              title: `Sticky messages (${all.length})`,
              description: all.map(
                (entry) => `<#${entry.channelId}> \u2014 every ${entry.cap} messages
> ${(0, import_format.truncate)(entry.message, 80)}`
              ).join("\n\n") || "None configured."
            })
          ]
        });
      }
    }
  ]
});
//# sourceMappingURL=sticky.command.js.map