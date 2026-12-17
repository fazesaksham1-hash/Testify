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
var audit_exports = {};
__export(audit_exports, {
  auditChange: () => auditChange,
  auditSettings: () => auditSettings,
  changedScreen: () => changedScreen
});
module.exports = __toCommonJS(audit_exports);
var import_errors = require("../core/errors.js");
var import_dashboardAuditRepository = require("../database/repositories/dashboardAuditRepository.js");
var import_bot = require("../lib/bot/index.js");
var import_shared = require("@testify/shared");
async function auditChange(context, entry) {
  await write(context, entry);
}
async function auditSettings(context, entry) {
  await write(context, {
    action: entry.action,
    summary: entry.summary,
    before: (0, import_shared.restorableFields)(entry.action, entry.before),
    after: (0, import_shared.restorableFields)(entry.action, entry.after)
  });
}
async function write(context, entry) {
  const session = context.get("session");
  if (session === void 0) return;
  try {
    await (0, import_dashboardAuditRepository.recordAudit)({
      actorId: session.userId,
      actorTag: session.username,
      guildId: context.get("guild")?.id ?? null,
      action: entry.action,
      summary: entry.summary,
      ...entry.before === void 0 ? {} : { before: entry.before },
      ...entry.after === void 0 ? {} : { after: entry.after }
    });
  } catch (error) {
    context.get("client").logger.error({ err: (0, import_errors.toError)(error) }, "[API] Could not write a dashboard audit record");
  }
  countChange(context, entry.action);
}
const WRITTEN_FROM = {
  goodbye: "welcome",
  "shop-roles": "economy",
  tuning: "economy",
  verification: "settings",
  setup: ""
};
const NOT_CHANGES = /* @__PURE__ */ new Set(["test.send", "blacklist.add"]);
function changedScreen(path) {
  const match = /^\/api\/guilds\/\d{17,20}(?:\/([a-z-]+))?/.exec(path);
  if (match === null) return null;
  const part = match[1] ?? "";
  const screen = WRITTEN_FROM[part] ?? part;
  const route = screen === "" ? "/guilds/:guildId" : `/guilds/:guildId/${screen}`;
  return (0, import_shared.isScreenRoute)(route) ? route : null;
}
function wayOf(context, action) {
  if (action.startsWith("setup.")) return "setup";
  const via = context.req.header(import_shared.CHANGE_WAY_HEADER);
  return via === "put_back" || via === "backup" ? via : "save";
}
function countChange(context, action) {
  const guild = context.get("guild");
  if (guild === void 0 || NOT_CHANGES.has(action)) return;
  const screen = changedScreen(context.req.path);
  if (screen === null) return;
  (0, import_bot.recordEvent)(context.get("client"), import_bot.LENS_EVENTS.dashboardChange, { screen, how: wayOf(context, action) }, guild.id);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  auditChange,
  auditSettings,
  changedScreen
});
//# sourceMappingURL=audit.js.map