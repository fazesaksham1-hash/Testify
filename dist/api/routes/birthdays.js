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
var birthdays_exports = {};
__export(birthdays_exports, {
  birthdays: () => birthdays
});
module.exports = __toCommonJS(birthdays_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_birthdays = require("../../lib/birthdays/index.js");
var import_shared = require("@testify/shared");
const birthdays = new import_hono.Hono();
birthdays.use("*", import_session.requireGuild);
function summarise(patch) {
  const parts = [];
  if (patch.enabled !== void 0) parts.push(patch.enabled ? "Turned birthday posts on" : "Turned birthday posts off");
  if (patch.channelId !== void 0) parts.push("Moved birthday posts");
  if (patch.message !== void 0) parts.push("Edited the birthday message");
  return parts.join(", ");
}
birthdays.get("/", async (context) => context.json(await (0, import_birthdays.readBirthdayOverview)((0, import_context.guildOf)(context))));
birthdays.patch("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.birthdayPatch);
  const before = await (0, import_birthdays.readBirthdayOverview)(guild);
  await (0, import_birthdays.applyBirthdaySettings)(guild, patch, context.get("session")?.userId ?? null);
  const after = await (0, import_birthdays.readBirthdayOverview)(guild);
  await (0, import_audit.auditSettings)(context, { action: "birthdays.update", summary: summarise(patch), before, after });
  return context.json(after);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  birthdays
});
//# sourceMappingURL=birthdays.js.map