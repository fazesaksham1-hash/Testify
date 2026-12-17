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
var guildAppeals_exports = {};
__export(guildAppeals_exports, {
  guildAppeals: () => guildAppeals
});
module.exports = __toCommonJS(guildAppeals_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_appealRepository = require("../../database/repositories/appealRepository.js");
var import_appeals = require("../../lib/appeals/index.js");
var import_shared = require("@testify/shared");
const guildAppeals = new import_hono.Hono();
guildAppeals.use("*", import_session.requireGuild);
guildAppeals.get(
  "/settings",
  async (context) => context.json(await (0, import_appeals.readAppealSettings)(context.get("client"), (0, import_context.guildOf)(context)))
);
guildAppeals.patch("/settings", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.appealSettingsPatch);
  const settings = await (0, import_appeals.applyAppealSettings)(
    context.get("client"),
    guild,
    patch,
    context.get("session")?.userId ?? null
  );
  await (0, import_audit.auditChange)(context, {
    action: "appeals.update",
    summary: patch.enabled === void 0 ? "Changed the ban appeals" : `Turned ban appeals ${patch.enabled ? "on" : "off"}`,
    after: settings
  });
  return context.json(settings);
});
guildAppeals.get("/", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.BanMembers), async (context) => {
  const { status, page, perPage } = (0, import_validate.parseQuery)(context, import_shared.appealListQuery);
  const { items, total } = await (0, import_appealRepository.listAppeals)((0, import_context.guildOf)(context).id, status, {
    skip: (page - 1) * perPage,
    limit: perPage
  });
  const body = { items: items.map(import_appeals.toAppealRow), total, page, perPage };
  return context.json(body);
});
guildAppeals.post("/:appealId/decision", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.BanMembers), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { appealId } = (0, import_validate.parseParams)(context, import_shared.appealParams);
  const decision = await (0, import_validate.parseBody)(context, import_shared.appealDecision);
  const session = context.get("session");
  if (session === void 0) throw (0, import_errors.unauthorised)();
  const decided = await (0, import_appeals.decideOnAppeal)(context.get("client"), guild, appealId, decision, {
    id: session.userId,
    username: session.username
  });
  await (0, import_audit.auditChange)(context, {
    action: decided.status === "accepted" ? "appeals.accept" : "appeals.refuse",
    summary: `${decided.status === "accepted" ? "Accepted" : "Refused"} ${decided.username}'s ban appeal`
  });
  return context.json((0, import_appeals.toAppealRow)(decided));
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  guildAppeals
});
//# sourceMappingURL=guildAppeals.js.map