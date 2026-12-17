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
var music_constants_exports = {};
__export(music_constants_exports, {
  CHOICE_MAX: () => CHOICE_MAX,
  DEFAULT_VOLUME: () => DEFAULT_VOLUME,
  EMPTY_QUEUE: () => EMPTY_QUEUE,
  LOOP_MODES: () => LOOP_MODES,
  MAX_TRACK_ATTEMPTS: () => MAX_TRACK_ATTEMPTS,
  MAX_VOLUME: () => MAX_VOLUME,
  MIN_VOLUME: () => MIN_VOLUME,
  MUSIC_ADD_ID: () => MUSIC_ADD_ID,
  MUSIC_ID: () => MUSIC_ID,
  MUSIC_SOURCES: () => MUSIC_SOURCES,
  MUSIC_SOURCE_NAMES: () => MUSIC_SOURCE_NAMES,
  MUSIC_SYSTEM_SUBCOMMAND: () => MUSIC_SYSTEM_SUBCOMMAND,
  RETRIES_AFTER: () => RETRIES_AFTER,
  SEARCH_RESULTS: () => SEARCH_RESULTS,
  UNITY_VOLUME: () => UNITY_VOLUME,
  VOLUME_STEP: () => VOLUME_STEP
});
module.exports = __toCommonJS(music_constants_exports);
const UNITY_VOLUME = 100;
const DEFAULT_VOLUME = 50;
const MIN_VOLUME = 0;
const MAX_VOLUME = 200;
const VOLUME_STEP = 10;
const MUSIC_ID = "music";
const MUSIC_ADD_ID = "musicadd";
const RETRIES_AFTER = {
  forbidden: 1,
  "bot-check": 0,
  session: 0,
  unavailable: 0,
  drm: 0,
  disk: 0
};
const MUSIC_SOURCES = ["youtube", "soundcloud", "spotify", "other"];
const MUSIC_SOURCE_NAMES = {
  youtube: "YouTube",
  soundcloud: "SoundCloud",
  spotify: "Spotify",
  other: "the web"
};
const LOOP_MODES = ["off", "track", "queue"];
const EMPTY_QUEUE = { tracks: [], index: -1, loop: "off" };
const MAX_TRACK_ATTEMPTS = 3;
const CHOICE_MAX = 100;
const MUSIC_SYSTEM_SUBCOMMAND = "system";
const SEARCH_RESULTS = 8;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CHOICE_MAX,
  DEFAULT_VOLUME,
  EMPTY_QUEUE,
  LOOP_MODES,
  MAX_TRACK_ATTEMPTS,
  MAX_VOLUME,
  MIN_VOLUME,
  MUSIC_ADD_ID,
  MUSIC_ID,
  MUSIC_SOURCES,
  MUSIC_SOURCE_NAMES,
  MUSIC_SYSTEM_SUBCOMMAND,
  RETRIES_AFTER,
  SEARCH_RESULTS,
  UNITY_VOLUME,
  VOLUME_STEP
});
//# sourceMappingURL=music.constants.js.map