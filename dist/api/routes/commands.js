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
var commands_exports = {};
__export(commands_exports, {
  commands: () => commands
});
module.exports = __toCommonJS(commands_exports);
var import_hono = require("hono");
var import_session = require("../middleware/session.js");
var import_instance = require("../../config/instance.js");
var import_bot = require("../../lib/bot/index.js");
const commands = new import_hono.Hono().use("*", import_session.requireAuth).get("/", (context) => {
  const client = context.get("client");
  const session = context.get("session");
  return context.json(
    (0, import_bot.buildCatalogue)(client.commands.values(), {
      prefix: (0, import_instance.instanceConfig)().defaultPrefix,
      includeOwnerOnly: session !== void 0 && client.isOwner(session.userId)
    })
  );
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  commands
});
//# sourceMappingURL=commands.js.map