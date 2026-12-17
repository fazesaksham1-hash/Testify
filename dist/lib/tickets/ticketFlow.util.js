"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var ticketFlow_util_exports = {};
__export(ticketFlow_util_exports, {
  canJoinTicket: () => canJoinTicket,
  claimTicketFor: () => claimTicketFor,
  closeTicket: () => closeTicket,
  lockTicket: () => lockTicket,
  openTicket: () => openTicket,
  toggleTicketMember: () => toggleTicketMember
});
module.exports = __toCommonJS(ticketFlow_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_strings = require("../../config/strings.js");
var import_button = require("../../core/button.js");
var import_errors = require("../../core/errors.js");
var import_ticketRepository = require("../../database/repositories/ticketRepository.js");
var import_components = require("../discord/components.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_tickets2 = require("./tickets.constants.js");
function ticketControls() {
  return (0, import_components.row)(
    (0, import_components.button)({
      id: (0, import_button.customId)(import_tickets2.TICKET_ID, "close"),
      label: import_strings.strings.ticket.closeLabel,
      emoji: import_strings.strings.ticket.closeEmoji,
      style: import_discord.ButtonStyle.Danger
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)(import_tickets2.TICKET_ID, "lock"),
      label: import_strings.strings.ticket.lockLabel,
      emoji: import_strings.strings.ticket.lockEmoji,
      style: import_discord.ButtonStyle.Secondary
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)(import_tickets2.TICKET_ID, "unlock"),
      label: import_strings.strings.ticket.unlockLabel,
      emoji: import_strings.strings.ticket.unlockEmoji,
      style: import_discord.ButtonStyle.Secondary
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)(import_tickets2.TICKET_ID, "claim"),
      label: import_strings.strings.ticket.claimLabel,
      emoji: import_strings.strings.ticket.claimEmoji,
      style: import_discord.ButtonStyle.Success
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)(import_tickets2.TICKET_ID, "members"),
      label: import_strings.strings.ticket.manageLabel,
      emoji: import_strings.strings.ticket.manageEmoji,
      style: import_discord.ButtonStyle.Primary
    })
  );
}
const opening = /* @__PURE__ */ new Set();
async function openTicket(guild, setup, owner) {
  const key = `${guild.id}:${owner.id}`;
  if (opening.has(key)) throw new import_errors.UserFacingError(import_strings.strings.ticket.alreadyExists);
  opening.add(key);
  try {
    return await openTicketChannel(guild, setup, owner);
  } finally {
    opening.delete(key);
  }
}
async function openTicketChannel(guild, setup, owner) {
  if (await (0, import_ticketRepository.findOpenTicket)(guild.id, owner.id)) throw new import_errors.UserFacingError(import_strings.strings.ticket.alreadyExists);
  const channel = await guild.channels.create({
    name: `${import_constants.TICKET.namePrefix}${owner.username}`.slice(0, 100),
    type: import_discord.ChannelType.GuildText,
    parent: setup.categoryId,
    permissionOverwrites: [
      { id: setup.everyoneRoleId, deny: [import_discord.PermissionFlagsBits.ViewChannel] },
      {
        id: owner.id,
        allow: [
          import_discord.PermissionFlagsBits.ViewChannel,
          import_discord.PermissionFlagsBits.SendMessages,
          import_discord.PermissionFlagsBits.ReadMessageHistory,
          import_discord.PermissionFlagsBits.AttachFiles
        ]
      },
      {
        id: setup.handlerRoleId,
        allow: [
          import_discord.PermissionFlagsBits.ViewChannel,
          import_discord.PermissionFlagsBits.SendMessages,
          import_discord.PermissionFlagsBits.ReadMessageHistory,
          import_discord.PermissionFlagsBits.ManageMessages
        ]
      }
    ]
  });
  await (0, import_ticketRepository.createTicket)({ guildId: guild.id, ownerId: owner.id, channelId: channel.id }).catch(async (error) => {
    await channel.delete("The ticket could not be recorded").catch(() => void 0);
    throw error;
  });
  await channel.send({
    content: `${owner.toString()} <@&${setup.handlerRoleId}>`,
    allowedMentions: { users: [owner.id], roles: [setup.handlerRoleId] },
    embeds: [
      (0, import_embeds.embed)({
        category: "tickets",
        title: import_strings.strings.ticket.welcomeTitle,
        description: import_strings.strings.ticket.welcomeDescription
      })
    ],
    components: [ticketControls()]
  });
  return channel;
}
async function lockTicket(channel, ticket, locking) {
  if (ticket.isLocked === locking) {
    throw new import_errors.UserFacingError(locking ? import_strings.strings.ticket.alreadyLocked : import_strings.strings.ticket.alreadyUnlocked);
  }
  await channel.permissionOverwrites.edit(ticket.ownerId, { SendMessages: !locking });
  await (0, import_ticketRepository.setTicketLocked)(channel.id, locking);
}
async function claimTicketFor(ticket, moderatorId) {
  if (!await (0, import_ticketRepository.claimTicket)(ticket.channelId, moderatorId)) {
    throw new import_errors.UserFacingError(
      ticket.claimedById === null ? "Somebody else has just claimed this ticket." : `${import_strings.strings.ticket.alreadyClaimed} <@${ticket.claimedById}>.`
    );
  }
}
function canJoinTicket(ticket, picked, inServer) {
  return picked !== void 0 && !picked.bot && picked.id !== ticket.ownerId && inServer;
}
async function toggleTicketMember(channel, ticket, userId) {
  if (ticket.memberIds.includes(userId)) {
    await channel.permissionOverwrites.delete(userId);
    await (0, import_ticketRepository.removeTicketMember)(channel.id, userId);
    return "removed";
  }
  await channel.permissionOverwrites.edit(userId, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true });
  await (0, import_ticketRepository.addTicketMember)(channel.id, userId);
  return "added";
}
async function fileTranscript(client, setup, ticket, channel, closedBy) {
  const destination = await client.channels.fetch(setup.transcriptChannelId).catch(() => null);
  if (destination?.isTextBased() !== true || !destination.isSendable()) return;
  const { createTranscript } = await import("discord-html-transcripts");
  const transcript = await createTranscript(channel, { filename: `ticket-${ticket.ticketId}.html`, poweredBy: false });
  await destination.send({
    embeds: [
      (0, import_embeds.embed)({
        category: "tickets",
        title: `Ticket ${ticket.ticketId} closed`,
        fields: [
          { name: import_strings.strings.ticket.transcriptMember, value: `<@${ticket.ownerId}>`, inline: true },
          {
            name: import_strings.strings.ticket.transcriptClaimed,
            value: ticket.claimedById !== null ? `<@${ticket.claimedById}>` : "Nobody",
            inline: true
          },
          { name: import_strings.strings.ticket.transcriptModerator, value: closedBy.toString(), inline: true }
        ]
      })
    ],
    files: [transcript]
  });
}
async function closeTicket(client, setup, ticket, channel, closedBy) {
  await fileTranscript(client, setup, ticket, channel, closedBy);
  await (0, import_ticketRepository.deleteTicket)(channel.id);
  client.timers.after(`ticket:${channel.id}`, import_constants.TICKET.closeDelayMs, async () => {
    await channel.delete(`Ticket closed by ${closedBy.username}`).catch(() => null);
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  canJoinTicket,
  claimTicketFor,
  closeTicket,
  lockTicket,
  openTicket,
  toggleTicketMember
});
//# sourceMappingURL=ticketFlow.util.js.map