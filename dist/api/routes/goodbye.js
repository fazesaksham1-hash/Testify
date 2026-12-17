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
var goodbye_exports = {};
__export(goodbye_exports, {
  goodbye: () => goodbye
});
module.exports = __toCommonJS(goodbye_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_welcome = require("../../lib/welcome/index.js");
var import_shared = require("@testify/shared");
const goodbye = new import_hono.Hono();
goodbye.use("*", import_session.requireGuild);
function summarise(patch) {
  const parts = [];
  if (patch.enabled !== void 0) parts.push(patch.enabled ? "Turned goodbyes on" : "Turned goodbyes off");
  if (patch.channelId !== void 0) parts.push("Moved the goodbye");
  if (patch.message !== void 0) parts.push("Edited the goodbye");
  if (patch.style !== void 0) parts.push(`Goodbye sent as ${patch.style === "embed" ? "an embed" : "a message"}`);
  return parts.join(", ");
}
goodbye.get("/", async (context) => context.json(await (0, import_welcome.readGoodbye)((0, import_context.guildOf)(context))));
goodbye.patch("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.goodbyePatch);
  const before = await (0, import_welcome.readGoodbye)(guild);
  const settings = await (0, import_welcome.applyGoodbye)(guild, patch, context.get("session")?.userId ?? null);
  await (0, import_audit.auditSettings)(context, { action: "goodbye.update", summary: summarise(patch), before, after: settings });
  return context.json(settings);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  goodbye
});
//# sourceMappingURL=goodbye.js.map