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
var tickets_schema_exports = {};
__export(tickets_schema_exports, {
  Ticket: () => Ticket,
  TicketSetup: () => TicketSetup
});
module.exports = __toCommonJS(tickets_schema_exports);
var import_mongoose = require("mongoose");
const ticketSetupSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    channelId: { type: String, required: true },
    categoryId: { type: String, required: true },
    transcriptChannelId: { type: String, required: true },
    handlerRoleId: { type: String, required: true },
    everyoneRoleId: { type: String, required: true },
    description: { type: String, required: true, default: "Click the button below to open a ticket." },
    buttonLabel: { type: String, required: true, default: "Create ticket" },
    buttonEmoji: { type: String, required: true, default: "\u{1F3AB}" },
    messageId: { type: String, default: null }
  },
  { timestamps: true }
);
const TicketSetup = (0, import_mongoose.model)("TicketSetup", ticketSetupSchema);
const ticketSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    ownerId: { type: String, required: true },
    memberIds: { type: [String], required: true, default: [] },
    ticketId: { type: String, required: true },
    channelId: { type: String, required: true, unique: true },
    isLocked: { type: Boolean, required: true, default: false },
    isClaimed: { type: Boolean, required: true, default: false },
    claimedById: { type: String, default: null }
  },
  { timestamps: true }
);
ticketSchema.index({ guildId: 1, ownerId: 1 });
ticketSchema.index({ guildId: 1, ticketId: 1 }, { unique: true });
const Ticket = (0, import_mongoose.model)("Ticket", ticketSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Ticket,
  TicketSetup
});
//# sourceMappingURL=tickets.schema.js.map