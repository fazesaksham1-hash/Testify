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
var invites_command_exports = {};
__export(invites_command_exports, {
  default: () => invites_command_default
});
module.exports = __toCommonJS(invites_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_inviteRepository = require("../../database/repositories/inviteRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_invites = require("../../lib/invites/index.js");
var import_shared = require("@testify/shared");
var invites_command_default = (0, import_command.defineCommand)({
  name: import_invites.INVITE_COMMAND,
  description: "Shows whose invites brought members in, and turns invite tracking on.",
  category: "community",
  guildOnly: true,
  subcommands: [
    {
      name: "view",
      description: "Shows how many members somebody's invites brought in, and whose invite they joined with.",
      options: [{ name: "user", description: "Whose invites to show. Defaults to you.", type: "user" }],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user") ?? interaction.user;
        const [standing, joined] = await Promise.all([
          (0, import_inviteRepository.standingOf)(guild.id, target.id),
          (0, import_inviteRepository.latestJoinOf)(guild.id, target.id)
        ]);
        const inviterId = joined?.inviterId ?? null;
        const joinedWith = joined?.vanity === true ? "The server's own link" : inviterId === null ? "Not known" : `${(0, import_format.mentionOf)(inviterId)}'s invite`;
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "community",
              title: `\u{1F4E8} ${target.username}'s invites`,
              description: `Their invites brought in **${(0, import_format.formatNumber)(standing.joins)}** ${standing.joins === 1 ? "member" : "members"}.`,
              fields: [
                { name: "Still here", value: (0, import_format.formatNumber)(standing.joins - standing.left), inline: true },
                { name: "Left since", value: (0, import_format.formatNumber)(standing.left), inline: true },
                { name: "They joined with", value: joinedWith, inline: true }
              ]
            })
          ],
          allowedMentions: { parse: [] }
        });
      }
    },
    {
      name: "top",
      description: "Shows the members whose invites brought in the most people who stayed.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const top = await (0, import_inviteRepository.topInviters)(guild.id, import_shared.INVITE_LIMITS.top);
        await (0, import_discord2.reply)(interaction, {
          embeds: [(0, import_discord2.embed)({ category: "community", title: "\u{1F4E8} Top inviters", description: (0, import_invites.standingLines)(top) })],
          allowedMentions: { parse: [] }
        });
      }
    },
    {
      name: "settings",
      description: "Turns invite tracking on or off, and picks where joins are announced.",
      private: true,
      permissions: [import_discord.PermissionFlagsBits.ManageGuild],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        await (0, import_discord2.reply)(interaction, (0, import_invites.inviteSettingsPanel)(await (0, import_invites.readInviteSettings)(guild), interaction.user.id));
      }
    }
  ]
});
//# sourceMappingURL=invites.command.js.map