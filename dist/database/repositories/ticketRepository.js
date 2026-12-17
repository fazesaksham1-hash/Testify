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
var ticketRepository_exports = {};
__export(ticketRepository_exports, {
  addTicketMember: () => addTicketMember,
  claimTicket: () => claimTicket,
  countOpenTickets: () => countOpenTickets,
  createTicket: () => createTicket,
  deleteTicket: () => deleteTicket,
  deleteTicketSetup: () => deleteTicketSetup,
  findOpenTicket: () => findOpenTicket,
  getTicketByChannel: () => getTicketByChannel,
  getTicketSetup: () => getTicketSetup,
  listOpenTickets: () => listOpenTickets,
  removeTicketMember: () => removeTicketMember,
  saveTicketSetup: () => saveTicketSetup,
  setTicketLocked: () => setTicketLocked
});
module.exports = __toCommonJS(ticketRepository_exports);
var import_node_crypto = require("node:crypto");
var import_tickets = require("../models/tickets.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function getTicketSetup(guildId) {
  return import_tickets.TicketSetup.findOne({ guildId }).lean().exec();
}
async function saveTicketSetup(guildId, fields) {
  return import_tickets.TicketSetup.findOneAndUpdate({ guildId }, { $set: fields }, UPSERT).exec();
}
async function deleteTicketSetup(guildId) {
  return (await import_tickets.TicketSetup.deleteOne({ guildId }).exec()).deletedCount > 0;
}
async function countOpenTickets(guildId) {
  return import_tickets.Ticket.countDocuments({ guildId }).exec();
}
async function listOpenTickets(guildId) {
  return import_tickets.Ticket.find({ guildId }).sort({ createdAt: 1 }).lean().exec();
}
async function findOpenTicket(guildId, ownerId) {
  return import_tickets.Ticket.findOne({ guildId, ownerId }).lean().exec();
}
async function getTicketByChannel(channelId) {
  return import_tickets.Ticket.findOne({ channelId }).lean().exec();
}
async function createTicket(input) {
  const doc = await import_tickets.Ticket.create({
    ...input,
    ticketId: (0, import_node_crypto.randomUUID)().slice(0, 8),
    memberIds: [input.ownerId],
    isLocked: false,
    isClaimed: false,
    claimedById: null
  });
  return doc.toObject();
}
async function setTicketLocked(channelId, isLocked) {
  return import_tickets.Ticket.findOneAndUpdate({ channelId }, { $set: { isLocked } }, { returnDocument: "after", lean: true }).lean().exec();
}
async function claimTicket(channelId, moderatorId) {
  return import_tickets.Ticket.findOneAndUpdate(
    { channelId, isClaimed: false },
    { $set: { isClaimed: true, claimedById: moderatorId } },
    { returnDocument: "after", lean: true }
  ).lean().exec();
}
async function addTicketMember(channelId, userId) {
  return import_tickets.Ticket.findOneAndUpdate(
    { channelId },
    { $addToSet: { memberIds: userId } },
    { returnDocument: "after", lean: true }
  ).lean().exec();
}
async function removeTicketMember(channelId, userId) {
  return import_tickets.Ticket.findOneAndUpdate(
    { channelId },
    { $pull: { memberIds: userId } },
    { returnDocument: "after", lean: true }
  ).lean().exec();
}
async function deleteTicket(channelId) {
  return (await import_tickets.Ticket.deleteOne({ channelId }).exec()).deletedCount > 0;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addTicketMember,
  claimTicket,
  countOpenTickets,
  createTicket,
  deleteTicket,
  deleteTicketSetup,
  findOpenTicket,
  getTicketByChannel,
  getTicketSetup,
  listOpenTickets,
  removeTicketMember,
  saveTicketSetup,
  setTicketLocked
});
//# sourceMappingURL=ticketRepository.js.map