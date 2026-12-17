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
var ticket_exports = {};
__export(ticket_exports, {
  default: () => ticket_default
});
module.exports = __toCommonJS(ticket_exports);
var import_discord = require("discord.js");
var import_strings = require("../config/strings.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_ticketRepository = require("../database/repositories/ticketRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_tickets = require("../lib/tickets/index.js");
var ticket_default = (0, import_button.defineButton)({
  id: import_tickets.TICKET_ID,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (!guild) throw new import_errors.UserFacingError(import_strings.strings.generic.guildOnly);
    const setup = await (0, import_ticketRepository.getTicketSetup)(guild.id);
    if (!setup) throw new import_errors.UserFacingError("The ticket system is not configured in this server.");
    if (context.action === "open") {
      if (!interaction.isButton()) return;
      const channel2 = await (0, import_tickets.openTicket)(guild, setup, interaction.user);
      await interaction.reply({
        embeds: [(0, import_discord2.successEmbed)(`${import_strings.strings.ticket.created} ${channel2.toString()}`)],
        flags: import_discord.MessageFlags.Ephemeral
      });
      return;
    }
    const ticket = await (0, import_ticketRepository.getTicketByChannel)(interaction.channelId ?? "");
    if (!ticket) throw new import_errors.UserFacingError("This is not a ticket channel.");
    const channel = interaction.channel;
    if (channel?.type !== import_discord.ChannelType.GuildText) throw new import_errors.UserFacingError(import_strings.strings.ticket.error);
    const member = await guild.members.fetch(interaction.user.id).catch(() => null);
    const isHandler = member?.roles.cache.has(setup.handlerRoleId) === true;
    if (!isHandler && ticket.ownerId !== interaction.user.id) {
      throw new import_errors.UserFacingError(import_strings.strings.ticket.noPermissions);
    }
    const requireHandler = () => {
      if (!isHandler) throw new import_errors.UserFacingError(import_strings.strings.ticket.noPermissions);
    };
    switch (context.action) {
      case "lock":
      case "unlock": {
        requireHandler();
        const locking = context.action === "lock";
        await (0, import_tickets.lockTicket)(channel, ticket, locking);
        await interaction.reply({ embeds: [(0, import_discord2.successEmbed)(locking ? import_strings.strings.ticket.locked : import_strings.strings.ticket.unlocked)] });
        return;
      }
      case "claim":
        requireHandler();
        await (0, import_tickets.claimTicketFor)(ticket, interaction.user.id);
        await interaction.reply({
          embeds: [(0, import_discord2.successEmbed)(`${import_strings.strings.ticket.claimed} ${interaction.user.toString()}.`)]
        });
        return;
      case "members": {
        requireHandler();
        await interaction.reply({
          embeds: [(0, import_discord2.embed)({ category: "tickets", description: import_strings.strings.ticket.manageMenuTitle })],
          components: [
            (0, import_discord2.row)(
              (0, import_discord2.userSelect)({
                id: (0, import_button.customId)(import_tickets.TICKET_ID, "toggle-member"),
                placeholder: import_strings.strings.ticket.manageMenuTitle
              })
            )
          ],
          flags: import_discord.MessageFlags.Ephemeral
        });
        return;
      }
      case "toggle-member": {
        if (!interaction.isUserSelectMenu()) return;
        requireHandler();
        const userId = interaction.values[0];
        if (userId === void 0) return;
        if (!(0, import_tickets.canJoinTicket)(ticket, interaction.users.get(userId), interaction.members.has(userId))) {
          throw new import_errors.UserFacingError(import_strings.strings.ticket.cannotAdd);
        }
        const change = await (0, import_tickets.toggleTicketMember)(channel, ticket, userId);
        await interaction.update({
          embeds: [
            (0, import_discord2.successEmbed)(
              `<@${userId}> ${change === "removed" ? import_strings.strings.ticket.memberRemoved : import_strings.strings.ticket.memberAdded}`
            )
          ],
          components: []
        });
        return;
      }
      case "close":
        await interaction.reply({
          embeds: [
            (0, import_discord2.embed)({
              category: "tickets",
              title: import_strings.strings.ticket.closingTitle,
              description: import_strings.strings.ticket.closingDescription
            })
          ]
        });
        await (0, import_tickets.closeTicket)(context.client, setup, ticket, channel, interaction.user);
        return;
      default:
        return;
    }
  }
});
//# sourceMappingURL=ticket.js.map