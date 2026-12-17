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
var openTickets_util_exports = {};
__export(openTickets_util_exports, {
  closeTicketFrom: () => closeTicketFrom,
  mayClose: () => mayClose,
  nameOf: () => nameOf,
  readOpenTickets: () => readOpenTickets
});
module.exports = __toCommonJS(openTickets_util_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_errors = require("../../core/errors.js");
var import_ticketRepository = require("../../database/repositories/ticketRepository.js");
var import_embeds = require("../discord/embeds.util.js");
var import_ticketFlow = require("./ticketFlow.util.js");
function mayClose(reader, handlerRoleId) {
  if (reader === void 0) return true;
  return handlerRoleId !== null && reader.roles.cache.has(handlerRoleId);
}
async function nameOf(client, guild, userId) {
  const member = guild.members.cache.get(userId);
  if (member !== void 0) return member.displayName;
  return (await client.users.fetch(userId).catch(() => null))?.username ?? userId;
}
async function readOpenTickets(client, guild, reader) {
  const [setup, tickets] = await Promise.all([(0, import_ticketRepository.getTicketSetup)(guild.id), (0, import_ticketRepository.listOpenTickets)(guild.id)]);
  return {
    canClose: setup !== null && mayClose(reader, setup.handlerRoleId || null),
    tickets: await Promise.all(
      tickets.map(async (ticket) => ({
        channelId: ticket.channelId,
        channelName: guild.channels.cache.get(ticket.channelId)?.name ?? null,
        ticketId: ticket.ticketId,
        ownerId: ticket.ownerId,
        ownerName: await nameOf(client, guild, ticket.ownerId),
        claimedById: ticket.claimedById,
        claimedByName: ticket.claimedById === null ? null : await nameOf(client, guild, ticket.claimedById),
        isLocked: ticket.isLocked,
        openedAt: ticket.createdAt.toISOString()
      }))
    )
  };
}
async function closeTicketFrom(client, guild, channelId, closedBy, reader) {
  const setup = await (0, import_ticketRepository.getTicketSetup)(guild.id);
  if (setup === null) throw new import_errors.UserFacingError("The ticket system is not set up here.");
  if (!mayClose(reader, setup.handlerRoleId || null)) throw new import_errors.UserFacingError(import_strings.strings.ticket.noPermissions);
  const ticket = await (0, import_ticketRepository.getTicketByChannel)(channelId);
  if (ticket?.guildId !== guild.id) throw new import_errors.UserFacingError("That ticket is not open in this server.");
  const channel = guild.channels.cache.get(channelId);
  if (channel?.type !== import_discord.ChannelType.GuildText) {
    throw new import_errors.UserFacingError("That ticket's channel is gone, so there is nothing to close.");
  }
  await channel.send({
    embeds: [
      (0, import_embeds.embed)({
        category: "tickets",
        title: import_strings.strings.ticket.closingTitle,
        description: import_strings.strings.ticket.closingDescription
      })
    ]
  }).catch(() => null);
  await (0, import_ticketFlow.closeTicket)(client, setup, ticket, channel, closedBy);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  closeTicketFrom,
  mayClose,
  nameOf,
  readOpenTickets
});
//# sourceMappingURL=openTickets.util.js.map