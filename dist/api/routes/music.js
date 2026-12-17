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
var music_exports = {};
__export(music_exports, {
  music: () => music
});
module.exports = __toCommonJS(music_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_music = require("../../lib/music/index.js");
var import_shared = require("@testify/shared");
const music = new import_hono.Hono();
music.use("*", import_session.requireGuild);
music.get("/", async (context) => context.json(await (0, import_music.readMusicSettings)((0, import_context.guildIdOf)(context))));
music.patch("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.musicPatch);
  const before = await (0, import_music.readMusicSettings)(guildId);
  const settings = await (0, import_music.applyMusicSettings)(guildId, body, context.get("session")?.userId ?? null);
  await (0, import_audit.auditSettings)(context, { action: "music.update", summary: summaryOf(body), before, after: settings });
  return context.json(settings);
});
function summaryOf(patch) {
  if ("enabled" in patch) return patch.enabled === true ? "Turned the music system on" : "Turned the music system off";
  return "Changed which roles may use the music system";
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  music
});
//# sourceMappingURL=music.js.map