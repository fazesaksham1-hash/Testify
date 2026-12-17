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
var cases_exports = {};
__export(cases_exports, {
  cases: () => cases
});
module.exports = __toCommonJS(cases_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
const cases = new import_hono.Hono();
cases.use("*", import_session.requireGuild);
cases.get("/settings", async (context) => context.json(await (0, import_moderation.readCaseSettings)((0, import_context.guildOf)(context))));
cases.put("/settings", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { logChannelId } = await (0, import_validate.parseBody)(context, import_shared.casePatch);
  const before = await (0, import_moderation.readCaseSettings)(guild);
  const settings = await (0, import_moderation.applyCaseSettings)(guild, logChannelId, context.get("session")?.userId ?? null);
  await (0, import_audit.auditSettings)(context, {
    action: "cases.settings",
    before,
    after: settings,
    summary: logChannelId === null ? "Stopped posting moderation cases" : `Moderation cases posted in <#${logChannelId}>`
  });
  return context.json(settings);
});
cases.get("/", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ModerateMembers), async (context) => {
  const { page, q, action } = (0, import_validate.parseQuery)(context, import_shared.caseQuery);
  return context.json(
    await (0, import_moderation.readCases)((0, import_context.guildOf)(context).id, { page, query: q, ...action === void 0 ? {} : { action } })
  );
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  cases
});
//# sourceMappingURL=cases.js.map