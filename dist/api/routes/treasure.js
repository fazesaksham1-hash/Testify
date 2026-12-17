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
var treasure_exports = {};
__export(treasure_exports, {
  treasure: () => treasure
});
module.exports = __toCommonJS(treasure_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_economy = require("../../lib/economy/index.js");
var import_shared = require("@testify/shared");
const treasure = new import_hono.Hono();
treasure.use("*", import_session.requireGuild);
function actorIdOf(context) {
  return context.get("session")?.userId ?? "";
}
treasure.get("/", async (context) => context.json(await (0, import_economy.readTreasure)((0, import_context.guildIdOf)(context))));
treasure.patch("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.treasurePatch);
  const before = await (0, import_economy.readTreasure)(guildId);
  const result = await (0, import_economy.applyTreasure)(guildId, body, actorIdOf(context));
  if ("problem" in result) throw (0, import_errors.badRequest)(result.problem);
  await (0, import_audit.auditSettings)(context, { action: "treasure.update", summary: summaryOf(body), before, after: result.settings });
  return context.json(result.settings);
});
treasure.post("/reset", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const settings = await (0, import_economy.resetTreasure)(guildId, actorIdOf(context));
  await (0, import_audit.auditChange)(context, { action: "treasure.reset", summary: "Reset the treasure settings to their defaults" });
  return context.json(settings);
});
function summaryOf(patch) {
  if ("enabled" in patch) return patch.enabled === true ? "Turned treasure drops on" : "Turned treasure drops off";
  return `Changed the treasure ${Object.keys(patch).join(", ")}`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  treasure
});
//# sourceMappingURL=treasure.js.map