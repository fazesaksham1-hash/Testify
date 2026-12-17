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
var ticket_command_exports = {};
__export(ticket_command_exports, {
  default: () => ticket_command_default
});
module.exports = __toCommonJS(ticket_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_ticketRepository = require("../../database/repositories/ticketRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_tickets = require("../../lib/tickets/index.js");
var ticket_command_default = (0, import_command.defineCommand)({
  name: "ticket",
  description: "Sets up the ticket panel members use to contact your staff.",
  category: "tickets",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  botPermissions: [import_discord.PermissionFlagsBits.ManageChannels, import_discord.PermissionFlagsBits.ManageRoles],
  subcommands: [
    {
      name: "setup",
      description: "Posts the ticket panel and saves where tickets should go.",
      options: [
        { name: "panel-channel", description: "Where the panel is posted.", type: "channel", required: true },
        { name: "category", description: "The category new tickets are created in.", type: "channel", required: true },
        {
          name: "transcripts",
          description: "Where closed-ticket transcripts are sent.",
          type: "channel",
          required: true
        },
        { name: "staff-role", description: "The role that can see and handle tickets.", type: "role", required: true },
        { name: "message", description: "The text shown on the panel.", type: "string", maxLength: 1e3 },
        { name: "button-label", description: "The text on the button.", type: "string", maxLength: 40 }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const staffRole = (0, import_command.roleOption)(interaction, "staff-role", true);
        if (!staffRole) throw new import_errors.UserFacingError("Pick the role that should handle tickets.");
        if (staffRole.id !== (await (0, import_ticketRepository.getTicketSetup)(guild.id))?.handlerRoleId) {
          const mentionsEveryRole = interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.MentionEveryone) === true;
          const problem = (0, import_tickets.staffRoleProblem)(guild, staffRole.id, mentionsEveryRole);
          if (problem !== null) throw new import_errors.UserFacingError(problem);
        }
        const panelChannel = (0, import_command.textChannelOption)(interaction, "panel-channel");
        if (!panelChannel) throw new import_errors.UserFacingError("Pick a channel I can post the panel in.");
        const language = (0, import_language.readerLanguage)(interaction);
        (0, import_discord2.requirePostable)(panelChannel, language, [import_discord.PermissionFlagsBits.EmbedLinks]);
        const category = (0, import_command.channelOption)(interaction, "category");
        if (category?.type !== import_discord.ChannelType.GuildCategory) {
          throw new import_errors.UserFacingError("The category has to be an actual channel category.");
        }
        const transcripts = (0, import_command.textChannelOption)(interaction, "transcripts");
        if (!transcripts) throw new import_errors.UserFacingError("Pick a channel I can send transcripts to.");
        (0, import_discord2.requirePostable)(transcripts, language, [import_discord.PermissionFlagsBits.EmbedLinks, import_discord.PermissionFlagsBits.AttachFiles]);
        const description = interaction.options.getString("message") ?? "Press the button below and we will be with you shortly.";
        const buttonLabel = interaction.options.getString("button-label") ?? "Create ticket";
        const messageId = await (0, import_tickets.publishTicketPanel)(guild, {
          ...(0, import_tickets.normaliseTicketSetup)(null),
          panelChannelId: panelChannel.id,
          description,
          buttonLabel
        });
        await (0, import_ticketRepository.saveTicketSetup)(guild.id, {
          channelId: panelChannel.id,
          categoryId: category.id,
          transcriptChannelId: transcripts.id,
          handlerRoleId: staffRole.id,
          everyoneRoleId: guild.roles.everyone.id,
          description,
          buttonLabel,
          buttonEmoji: "\u{1F3AB}",
          messageId
        });
        await (0, import_discord2.reply)(interaction, {
          embeds: [(0, import_discord2.successEmbed)(`Ticket panel posted in ${panelChannel}.`)]
        });
      }
    },
    {
      name: "status",
      description: "Shows how tickets are currently configured.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const setup = await (0, import_ticketRepository.getTicketSetup)(guild.id);
        if (!setup) throw new import_errors.UserFacingError("Tickets are not set up yet. Run `/ticket setup` first.");
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "tickets",
              title: "Ticket settings",
              fields: [
                { name: "Panel", value: `<#${setup.channelId}>`, inline: true },
                { name: "Category", value: `<#${setup.categoryId}>`, inline: true },
                { name: "Transcripts", value: `<#${setup.transcriptChannelId}>`, inline: true },
                { name: "Staff role", value: `<@&${setup.handlerRoleId}>`, inline: true }
              ]
            })
          ]
        });
      }
    },
    {
      name: "disable",
      description: "Turns the ticket system off. Existing ticket channels are left alone.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        if (!await (0, import_ticketRepository.deleteTicketSetup)(guild.id)) {
          throw new import_errors.UserFacingError("Tickets were not set up in this server.");
        }
        await (0, import_discord2.reply)(interaction, {
          embeds: [(0, import_discord2.successEmbed)("Tickets are off. The panel message can be deleted by hand.")]
        });
      }
    }
  ]
});
//# sourceMappingURL=ticket.command.js.map