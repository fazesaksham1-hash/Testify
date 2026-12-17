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
var casino_exports = {};
__export(casino_exports, {
  casino: () => casino
});
module.exports = __toCommonJS(casino_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_casino = require("../../lib/casino/index.js");
var import_shared = require("@testify/shared");
const casino = new import_hono.Hono();
casino.use("*", import_session.requireGuild);
casino.get("/", async (context) => context.json(await (0, import_casino.readCasinoSettings)((0, import_context.guildIdOf)(context))));
casino.patch("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.casinoPatch);
  const result = await (0, import_casino.applyCasinoSettings)(guildId, body, context.get("session")?.userId ?? null);
  if ("problem" in result) throw (0, import_errors.badRequest)(result.problem);
  await (0, import_audit.auditChange)(context, { action: "casino.update", summary: summaryOf(body) });
  return context.json(result.settings);
});
function summaryOf(patch) {
  if (patch.enabled !== void 0) return patch.enabled ? "Opened the casino" : "Closed the casino";
  const games = Object.entries(patch.games ?? {}).filter(([game]) => (0, import_shared.isCasinoGame)(game));
  if (games.length > 0) {
    return games.map(([game, on]) => `${on ? "Opened" : "Closed"} ${import_casino.CASINO_GAME_LABELS[game]}`).join(", ");
  }
  return "Changed the casino's bet limits";
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  casino
});
//# sourceMappingURL=casino.js.map