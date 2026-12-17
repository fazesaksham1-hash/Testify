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
var starboard_exports = {};
__export(starboard_exports, {
  starboard: () => starboard
});
module.exports = __toCommonJS(starboard_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_starboard = require("../../lib/starboard/index.js");
var import_shared = require("@testify/shared");
const starboard = new import_hono.Hono();
starboard.use("*", import_session.requireGuild);
function summarise(patch) {
  const parts = [];
  if (patch.enabled !== void 0) parts.push(patch.enabled ? "Turned the starboard on" : "Turned the starboard off");
  if (patch.channelId !== void 0) parts.push("Moved the starboard");
  if (patch.threshold !== void 0) parts.push(`Starboard needs ${String(patch.threshold)} stars`);
  if (patch.selfStar !== void 0) parts.push(patch.selfStar ? "Own stars count" : "Own stars do not count");
  return parts.join(", ");
}
starboard.get("/", async (context) => context.json(await (0, import_starboard.readStarboardSettings)((0, import_context.guildOf)(context))));
starboard.patch("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.starboardPatch);
  const before = await (0, import_starboard.readStarboardSettings)(guild);
  const settings = await (0, import_starboard.applyStarboardSettings)(guild, patch, context.get("session")?.userId ?? null);
  await (0, import_audit.auditSettings)(context, { action: "starboard.update", summary: summarise(patch), before, after: settings });
  return context.json(settings);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  starboard
});
//# sourceMappingURL=starboard.js.map