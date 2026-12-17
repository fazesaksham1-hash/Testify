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
var autoResponders_exports = {};
__export(autoResponders_exports, {
  autoResponders: () => autoResponders
});
module.exports = __toCommonJS(autoResponders_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_autoResponderRepository = require("../../database/repositories/autoResponderRepository.js");
var import_autoResponders = require("../../lib/autoResponders/index.js");
var import_shared = require("@testify/shared");
const autoResponders = new import_hono.Hono();
autoResponders.use("*", import_session.requireGuild);
const quoted = (trigger) => `\u201C${trigger.length > 60 ? `${trigger.slice(0, 59)}\u2026` : trigger}\u201D`;
async function existing(guildId, responderId) {
  if (await (0, import_autoResponderRepository.findAutoResponder)(guildId, responderId) === null) {
    throw (0, import_errors.notFound)("auto_responder_not_found", "That auto-responder has been deleted.");
  }
}
autoResponders.get("/", async (context) => context.json(await (0, import_autoResponders.readAutoResponders)((0, import_context.guildIdOf)(context))));
autoResponders.post("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.autoResponderInput);
  const created = await (0, import_autoResponders.addAutoResponder)(guildId, body, context.get("session")?.userId ?? null);
  await (0, import_audit.auditChange)(context, {
    action: "autoResponder.create",
    summary: `Auto-responder for ${quoted(created.trigger)}`
  });
  return context.json(await (0, import_autoResponders.readAutoResponders)(guildId), 201);
});
autoResponders.put("/:responderId", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const { responderId } = (0, import_validate.parseParams)(context, import_shared.autoResponderParams);
  await existing(guildId, responderId);
  const body = await (0, import_validate.parseBody)(context, import_shared.autoResponderInput);
  const saved = await (0, import_autoResponders.editAutoResponder)(guildId, responderId, body, context.get("session")?.userId ?? null);
  await (0, import_audit.auditChange)(context, {
    action: "autoResponder.update",
    summary: `Edited the auto-responder for ${quoted(saved.trigger)}`
  });
  return context.json(await (0, import_autoResponders.readAutoResponders)(guildId));
});
autoResponders.delete("/:responderId", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const { responderId } = (0, import_validate.parseParams)(context, import_shared.autoResponderParams);
  await existing(guildId, responderId);
  await (0, import_autoResponders.removeAutoResponder)(guildId, responderId);
  await (0, import_audit.auditChange)(context, { action: "autoResponder.delete", summary: "Deleted an auto-responder" });
  return context.json(await (0, import_autoResponders.readAutoResponders)(guildId));
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  autoResponders
});
//# sourceMappingURL=autoResponders.js.map