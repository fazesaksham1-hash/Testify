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
var tickets_exports = {};
__export(tickets_exports, {
  tickets: () => tickets
});
module.exports = __toCommonJS(tickets_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_ticketRepository = require("../../database/repositories/ticketRepository.js");
var import_tickets = require("../../lib/tickets/index.js");
var import_shared = require("@testify/shared");
const tickets = new import_hono.Hono();
tickets.use("*", import_session.requireGuild);
tickets.get("/", async (context) => context.json(await (0, import_tickets.readTickets)((0, import_context.guildOf)(context))));
tickets.patch("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.ticketPatch);
  const result = await (0, import_tickets.applyTickets)(
    guild,
    body,
    guild.roles.everyone.id,
    (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.MentionEveryone)
  );
  if ("problem" in result) throw (0, import_errors.badRequest)(result.problem);
  await (0, import_audit.auditChange)(context, {
    action: body.publish === true ? "tickets.publish" : "tickets.update",
    summary: body.publish === true ? "Posted the ticket panel" : "Changed the ticket settings"
  });
  return context.json(result.settings);
});
tickets.delete("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  if (!await (0, import_ticketRepository.deleteTicketSetup)(guild.id)) throw (0, import_errors.notFound)("tickets_not_found", "Tickets were not set up here.");
  await (0, import_audit.auditChange)(context, { action: "tickets.disable", summary: "Turned the ticket system off" });
  return context.json((0, import_tickets.normaliseTicketSetup)(null));
});
tickets.get(
  "/open",
  async (context) => context.json(await (0, import_tickets.readOpenTickets)(context.get("client"), (0, import_context.guildOf)(context), (0, import_context.readerOf)(context)))
);
tickets.post("/open/:channelId/close", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { channelId } = (0, import_validate.parseParams)(context, import_shared.openTicketParams);
  const client = context.get("client");
  const closer = await client.users.fetch((0, import_context.actorOf)(context).id).catch(() => null);
  if (closer === null) throw (0, import_errors.notFound)("user_not_found", "Discord does not know your account right now. Try again.");
  await (0, import_tickets.closeTicketFrom)(client, guild, channelId, closer, (0, import_context.readerOf)(context));
  await (0, import_audit.auditChange)(context, { action: "tickets.close", summary: "Closed a ticket", after: { channelId } });
  return context.json(await (0, import_tickets.readOpenTickets)(client, guild, (0, import_context.readerOf)(context)));
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  tickets
});
//# sourceMappingURL=tickets.js.map