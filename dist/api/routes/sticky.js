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
var sticky_exports = {};
__export(sticky_exports, {
  sticky: () => sticky
});
module.exports = __toCommonJS(sticky_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_stickyRepository = require("../../database/repositories/stickyRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_shared = require("@testify/shared");
const sticky = new import_hono.Hono();
sticky.use("*", import_session.requireGuild);
async function listFor(guild) {
  const entries = await (0, import_stickyRepository.listSticky)(guild.id);
  return {
    limit: import_shared.STICKY_LIMITS.maxPerGuild,
    entries: entries.map((entry) => ({
      channelId: entry.channelId,
      message: entry.message,
      cap: entry.cap,
      count: entry.count,
      posted: entry.lastMessageId !== null,
      canSend: (0, import_discord2.canPostIn)(guild, entry.channelId)
    }))
  };
}
sticky.get("/", async (context) => context.json(await listFor((0, import_context.guildOf)(context))));
sticky.put("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.stickyPut);
  const existing = await (0, import_stickyRepository.listSticky)(guild.id);
  const isNew = !existing.some((entry) => entry.channelId === body.channelId);
  if (isNew && existing.length >= import_shared.STICKY_LIMITS.maxPerGuild) {
    throw (0, import_errors.badRequest)(`A server can hold ${String(import_shared.STICKY_LIMITS.maxPerGuild)} sticky messages.`);
  }
  if (guild.channels.cache.get(body.channelId) === void 0) {
    throw (0, import_errors.badRequest)("That channel is not in this server.");
  }
  await (0, import_stickyRepository.setSticky)(guild.id, body.channelId, body.message, body.cap);
  await (0, import_audit.auditChange)(context, {
    action: isNew ? "sticky.create" : "sticky.update",
    summary: `Sticky message in <#${body.channelId}>`
  });
  return context.json(await listFor(guild));
});
sticky.delete("/:channelId", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { channelId } = (0, import_validate.parseParams)(context, import_shared.stickyChannelParam);
  if (!await (0, import_stickyRepository.removeSticky)(guild.id, channelId)) {
    throw (0, import_errors.notFound)("sticky_not_found", "There is no sticky in that channel.");
  }
  await (0, import_audit.auditChange)(context, { action: "sticky.delete", summary: `Removed the sticky in <#${channelId}>` });
  return context.json(await listFor(guild));
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  sticky
});
//# sourceMappingURL=sticky.js.map