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
var blacklist_exports = {};
__export(blacklist_exports, {
  blacklist: () => blacklist
});
module.exports = __toCommonJS(blacklist_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_blacklistRepository = require("../../database/repositories/blacklistRepository.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
const blacklist = new import_hono.Hono();
blacklist.use("*", import_session.requireOwner);
blacklist.get("/", async (context) => {
  const entries = await (0, import_blacklistRepository.listBlacklist)();
  return context.json(await Promise.all(entries.map((entry) => toRow(context.get("client"), entry))));
});
blacklist.post("/", async (context) => {
  const client = context.get("client");
  const { userId, reason } = await (0, import_validate.parseBody)(context, import_shared.blacklistAdd);
  const problem = (0, import_moderation.blacklistProblem)(client, userId);
  if (problem !== null) throw (0, import_errors.badRequest)(problem);
  const entry = await (0, import_blacklistRepository.addToBlacklist)(userId, reason === "" ? "No reason provided" : reason);
  await (0, import_audit.auditChange)(context, {
    action: "blacklist.add",
    summary: `Blacklisted ${userId}`,
    after: { userId, reason: entry.reason }
  });
  return context.json(await toRow(client, entry));
});
blacklist.delete("/:userId", async (context) => {
  const { userId } = (0, import_validate.parseParams)(context, import_shared.blacklistUserParam);
  const existing = await (0, import_blacklistRepository.findBlacklistEntry)(userId);
  const removed = await (0, import_blacklistRepository.removeFromBlacklist)(userId);
  if (!removed) throw (0, import_errors.notFound)("not_blacklisted", "That user is not blacklisted.");
  await (0, import_audit.auditChange)(context, {
    action: "blacklist.remove",
    summary: `Removed ${userId} from the blacklist`,
    before: { userId, reason: existing?.reason ?? null }
  });
  return context.json({ userId });
});
async function toRow(client, entry) {
  const user = client.users.cache.get(entry.userId) ?? await client.users.fetch(entry.userId).catch(() => null);
  return {
    userId: entry.userId,
    tag: user?.tag ?? null,
    avatarUrl: user?.displayAvatarURL({ extension: "png", size: 64 }) ?? null,
    reason: entry.reason,
    createdAt: entry.createdAt.toISOString()
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  blacklist
});
//# sourceMappingURL=blacklist.js.map