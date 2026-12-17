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
var giveaways_exports = {};
__export(giveaways_exports, {
  giveaways: () => giveaways
});
module.exports = __toCommonJS(giveaways_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_giveaways = require("../../lib/giveaways/index.js");
var import_shared = require("@testify/shared");
const giveaways = new import_hono.Hono();
giveaways.use("*", import_session.requireGuild);
async function listFor(context, guild) {
  return { giveaways: await (0, import_giveaways.listGiveaways)(context.get("client"), guild.id) };
}
giveaways.get("/", async (context) => context.json(await listFor(context, (0, import_context.guildOf)(context))));
giveaways.post("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.giveawayStart);
  if (guild.channels.cache.get(body.channelId) === void 0) {
    throw (0, import_errors.badRequest)("That channel is not in this server.");
  }
  const actorId = context.get("session")?.userId;
  if (actorId === void 0) throw (0, import_errors.badRequest)("Sign in again to start a giveaway.");
  const host = await context.get("client").users.fetch(actorId).catch(() => null);
  if (host === null) throw (0, import_errors.notFound)("user_not_found", "Discord does not know your account right now. Try again.");
  await (0, import_giveaways.startGiveaway)(context.get("client"), guild, { ...body, hostedBy: host });
  await (0, import_audit.auditChange)(context, { action: "giveaway.start", summary: `Started a giveaway for ${body.prize}` });
  return context.json(await listFor(context, guild));
});
giveaways.post("/:messageId/end", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { messageId } = (0, import_validate.parseParams)(context, import_shared.giveawayParams);
  await requireInGuild(context, guild, messageId);
  await (0, import_giveaways.endGiveaway)(context.get("client"), guild.id, messageId);
  await (0, import_audit.auditChange)(context, { action: "giveaway.end", summary: `Ended giveaway ${messageId}` });
  return context.json(await listFor(context, guild));
});
giveaways.post("/:messageId/reroll", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { messageId } = (0, import_validate.parseParams)(context, import_shared.giveawayParams);
  await requireInGuild(context, guild, messageId);
  await (0, import_giveaways.rerollGiveaway)(context.get("client"), guild.id, messageId);
  await (0, import_audit.auditChange)(context, { action: "giveaway.reroll", summary: `Rerolled giveaway ${messageId}` });
  return context.json(await listFor(context, guild));
});
giveaways.delete("/:messageId", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { messageId } = (0, import_validate.parseParams)(context, import_shared.giveawayParams);
  await requireInGuild(context, guild, messageId);
  await (0, import_giveaways.deleteGiveaway)(context.get("client"), guild.id, messageId);
  await (0, import_audit.auditChange)(context, { action: "giveaway.delete", summary: `Deleted giveaway ${messageId}` });
  return context.json(await listFor(context, guild));
});
async function requireInGuild(context, guild, messageId) {
  if (await (0, import_giveaways.findGiveaway)(context.get("client"), guild.id, messageId) === null) {
    throw (0, import_errors.notFound)("giveaway_not_found", "There is no giveaway with that id in this server.");
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  giveaways
});
//# sourceMappingURL=giveaways.js.map