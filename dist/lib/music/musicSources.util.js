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
var musicSources_util_exports = {};
__export(musicSources_util_exports, {
  allowsSource: () => allowsSource,
  applyMusicSources: () => applyMusicSources,
  fallsBackToSoundCloud: () => fallsBackToSoundCloud,
  normaliseMusicSources: () => normaliseMusicSources,
  readMusicSourceSetting: () => readMusicSourceSetting,
  readMusicSources: () => readMusicSources,
  sourcesLine: () => sourcesLine,
  sourcesName: () => sourcesName,
  withinSources: () => withinSources
});
module.exports = __toCommonJS(musicSources_util_exports);
var import_errors = require("../../core/errors.js");
var import_botSettingsRepository = require("../../database/repositories/botSettingsRepository.js");
var import_shared = require("@testify/shared");
function normaliseMusicSources(stored) {
  return { sources: stored?.musicSources ?? import_shared.DEFAULT_MUSIC_SOURCES, configured: stored !== null };
}
async function readMusicSourceSetting() {
  return normaliseMusicSources(await (0, import_botSettingsRepository.getBotSettings)());
}
async function readMusicSources() {
  return (await readMusicSourceSetting()).sources;
}
const NAMES = {
  both: "YouTube and SoundCloud",
  youtube: "YouTube only",
  soundcloud: "SoundCloud only"
};
function sourcesName(sources) {
  return NAMES[sources];
}
async function applyMusicSources(sources, actorId) {
  await (0, import_botSettingsRepository.saveBotSettings)({ musicSources: sources }, actorId);
  return { sources, configured: true };
}
function allowsSource(sources, source) {
  if (source === "youtube") return sources !== "soundcloud";
  if (source === "soundcloud") return sources !== "youtube";
  return true;
}
const SOURCE_LINES = {
  both: "\u{1F3B5} **Sources** \u2014 YouTube and SoundCloud. `/play` suggests from both, and falls back to SoundCloud when YouTube refuses.",
  youtube: "\u{1F3B5} **Sources** \u2014 YouTube only. The bot's owner has switched SoundCloud off.",
  soundcloud: "\u{1F3B5} **Sources** \u2014 SoundCloud only. The bot's owner has switched YouTube off."
};
function sourcesLine(sources) {
  return SOURCE_LINES[sources];
}
function searchSourceFor(sources) {
  return sources === "soundcloud" ? "soundcloud" : "youtube";
}
function fallsBackToSoundCloud(query, sources) {
  return sources === "both" && query.kind === "search" && query.named !== true && query.source === "youtube";
}
const OFF = {
  youtube: "The bot's owner has switched YouTube off, so music comes from SoundCloud only. Search by name instead.",
  soundcloud: "The bot's owner has switched SoundCloud off, so music comes from YouTube only. Search by name with `/play`."
};
function withinSources(query, sources) {
  if (query.kind === "search" && query.named !== true) return { ...query, source: searchSourceFor(sources) };
  if (query.source === "youtube" || query.source === "soundcloud") {
    if (!allowsSource(sources, query.source)) throw new import_errors.UserFacingError(OFF[query.source]);
  }
  return query;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  allowsSource,
  applyMusicSources,
  fallsBackToSoundCloud,
  normaliseMusicSources,
  readMusicSourceSetting,
  readMusicSources,
  sourcesLine,
  sourcesName,
  withinSources
});
//# sourceMappingURL=musicSources.util.js.map