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
var tempVoice_exports = {};
__export(tempVoice_exports, {
  tempVoice: () => tempVoice
});
module.exports = __toCommonJS(tempVoice_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_tempVoice = require("../../lib/tempVoice/index.js");
var import_shared = require("@testify/shared");
const tempVoice = new import_hono.Hono();
tempVoice.use("*", import_session.requireGuild);
function summarise(patch) {
  const parts = [];
  if (patch.enabled !== void 0) parts.push(patch.enabled ? "Turned join to create on" : "Turned join to create off");
  if (patch.lobbyChannelId !== void 0) parts.push("Changed the join-to-create lobby");
  if (patch.categoryId !== void 0) parts.push("Moved where new voice channels go");
  if (patch.nameTemplate !== void 0) parts.push("Renamed new voice channels");
  if (patch.userLimit !== void 0) parts.push("Changed the voice channel limit");
  return parts.join(", ");
}
tempVoice.get("/", async (context) => context.json(await (0, import_tempVoice.readTempVoiceSettings)((0, import_context.guildOf)(context))));
tempVoice.patch("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.tempVoicePatch);
  const before = await (0, import_tempVoice.readTempVoiceSettings)(guild);
  const settings = await (0, import_tempVoice.applyTempVoiceSettings)(guild, patch, context.get("session")?.userId ?? null);
  await (0, import_audit.auditSettings)(context, { action: "temp-voice.update", summary: summarise(patch), before, after: settings });
  return context.json(settings);
});
tempVoice.post("/lobby", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageChannels), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const settings = await (0, import_tempVoice.makeLobby)(guild, context.get("session")?.userId ?? null);
  await (0, import_audit.auditChange)(context, { action: "temp-voice.lobby", summary: "Made a join-to-create lobby" });
  return context.json(settings);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  tempVoice
});
//# sourceMappingURL=tempVoice.js.map