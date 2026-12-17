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
var bans_exports = {};
__export(bans_exports, {
  bans: () => bans
});
module.exports = __toCommonJS(bans_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
const bans = new import_hono.Hono();
bans.use("*", import_session.requireGuild);
const banMembers = (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.BanMembers);
bans.get("/", banMembers, async (context) => {
  const { page, q } = (0, import_validate.parseQuery)(context, import_shared.banQuery);
  return context.json(await (0, import_moderation.readBans)((0, import_context.guildOf)(context), { page, query: q }));
});
bans.post("/:userId/unban", banMembers, async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { userId } = (0, import_validate.parseParams)(context, import_shared.memberParams);
  const { reason } = await (0, import_validate.parseBody)(context, import_shared.unbanBody);
  if (guild.members.me?.permissions.has(import_discord.PermissionFlagsBits.BanMembers) !== true) {
    throw (0, import_errors.forbidden)("bot_missing_permission", "I need the Ban Members permission to lift a ban.");
  }
  const actor = (0, import_context.actorOf)(context);
  const softban = await (0, import_moderation.revokeSoftban)(guild, userId, actor);
  const user = softban ? null : await (0, import_moderation.unbanUser)(guild, userId, actor, reason ?? import_moderation.DEFAULT_REASON);
  await (0, import_audit.auditChange)(context, {
    action: softban ? "member.softban.revoke" : "member.unban",
    summary: softban ? "Lifted a softban early" : `Unbanned ${user?.username ?? userId}`,
    after: { reason: reason ?? null }
  });
  return context.json(await (0, import_moderation.readBans)(guild, { page: 1, query: "" }));
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  bans
});
//# sourceMappingURL=bans.js.map