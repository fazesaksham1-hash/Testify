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
var welcome_exports = {};
__export(welcome_exports, {
  welcome: () => welcome
});
module.exports = __toCommonJS(welcome_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_welcomeRepository = require("../../database/repositories/welcomeRepository.js");
var import_settings = require("../../lib/settings/index.js");
var import_shared = require("@testify/shared");
const welcome = new import_hono.Hono();
welcome.use("*", import_session.requireGuild);
welcome.get("/", async (context) => context.json(await (0, import_settings.readWelcomeConfig)((0, import_context.guildIdOf)(context))));
welcome.patch("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.welcomePatchSchema);
  const before = await (0, import_settings.readWelcomeConfig)(guildId);
  if (patch.enabled === false) {
    await (0, import_welcomeRepository.disableWelcome)(guildId);
  } else {
    const channelId = patch.channelId ?? before.channelId;
    if (channelId === null) throw (0, import_errors.badRequest)("Choose a channel for the greeting before turning it on.");
    await (0, import_welcomeRepository.saveWelcome)(guildId, {
      channelId,
      message: patch.message ?? before.message,
      style: patch.style ?? before.style
    });
  }
  const after = await (0, import_settings.readWelcomeConfig)(guildId);
  await (0, import_audit.auditSettings)(context, { action: "welcome.update", summary: summarisePatch(patch), before, after });
  return context.json(after);
});
function summarisePatch(patch) {
  const parts = [];
  if (patch.enabled !== void 0) parts.push(patch.enabled ? "Turned welcomes on" : "Turned welcomes off");
  if (patch.channelId !== void 0) parts.push("Changed the welcome channel");
  if (patch.message !== void 0) parts.push("Edited the greeting");
  if (patch.style !== void 0) parts.push(`Greeting sent as a ${patch.style}`);
  return parts.length === 0 ? "Changed the welcome settings" : parts.join(", ");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  welcome
});
//# sourceMappingURL=welcome.js.map