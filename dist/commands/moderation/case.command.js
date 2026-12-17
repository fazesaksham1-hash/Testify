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
var case_command_exports = {};
__export(case_command_exports, {
  default: () => case_command_default
});
module.exports = __toCommonJS(case_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_settings = require("../../lib/settings/index.js");
var case_command_default = (0, import_settings.recordsSettings)(
  ["cases.settings"],
  (0, import_command.defineCommand)({
    name: "case",
    description: "Looks up moderation cases, and chooses where they are logged.",
    category: "moderation",
    guildOnly: true,
    subcommands: [
      {
        name: "view",
        description: "Shows one case by its number.",
        private: true,
        permissions: [import_discord.PermissionFlagsBits.ModerateMembers],
        options: [{ name: "number", description: "The case number.", type: "integer", required: true, min: 1 }],
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const modCase = await (0, import_moderation.readCase)(guild.id, interaction.options.getInteger("number", true));
          await (0, import_discord2.reply)(interaction, { embeds: [(0, import_moderation.caseEmbed)(modCase)], allowedMentions: { parse: [] } });
        }
      },
      {
        name: "list",
        description: "Shows the latest cases, or one member's.",
        aliases: ["cases"],
        private: true,
        permissions: [import_discord.PermissionFlagsBits.ModerateMembers],
        options: [{ name: "user", description: "Only this member's cases.", type: "user" }],
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const user = interaction.options.getUser("user");
          const page = await (0, import_moderation.readCases)(guild.id, user === null ? {} : { userId: user.id });
          const lines = page.items.map(
            (modCase) => `**${modCase.number === null ? "\u2014" : `#${String(modCase.number)}`}** \xB7 ${import_moderation.CASE_ACTION_LABELS[modCase.action]} \xB7 <@${modCase.userId}> \xB7 ${(0, import_format.truncate)(modCase.reason, 60)} \xB7 ${(0, import_format.discordTime)(new Date(modCase.at), "R")}`
          );
          await (0, import_discord2.reply)(interaction, {
            embeds: [
              (0, import_discord2.embed)({
                category: "moderation",
                title: user === null ? "Latest cases" : `Cases for ${user.username}`,
                description: lines.length === 0 ? "No cases yet." : lines.join("\n"),
                ...page.total > page.items.length ? {
                  footer: `The ${String(page.items.length)} newest of ${String(page.total)}. The dashboard lists them all.`
                } : {}
              })
            ],
            allowedMentions: { parse: [] }
          });
        }
      },
      {
        name: "log",
        description: "Chooses where new cases are posted. Leave the channel out to stop posting them.",
        private: true,
        permissions: [import_discord.PermissionFlagsBits.ManageGuild],
        options: [{ name: "channel", description: "Where new cases are posted.", type: "channel" }],
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const channel = interaction.options.getChannel("channel");
          const settings = await (0, import_moderation.applyCaseSettings)(guild, channel?.id ?? null, interaction.user.id);
          await (0, import_discord2.reply)(interaction, {
            embeds: [
              (0, import_discord2.successEmbed)(
                settings.logChannelId === null ? "New cases are no longer posted anywhere. They are still recorded." : `New cases are posted in <#${settings.logChannelId}>.`
              )
            ]
          });
        }
      }
    ]
  })
);
//# sourceMappingURL=case.command.js.map