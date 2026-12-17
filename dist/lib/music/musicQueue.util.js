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
var musicQueue_util_exports = {};
__export(musicQueue_util_exports, {
  addTracks: () => addTracks,
  clearUpcoming: () => clearUpcoming,
  currentTrack: () => currentTrack,
  decideOnIdle: () => decideOnIdle,
  endedEarly: () => endedEarly,
  finished: () => finished,
  removeAt: () => removeAt,
  shuffleUpcoming: () => shuffleUpcoming,
  totalDurationMs: () => totalDurationMs,
  upcomingPage: () => upcomingPage
});
module.exports = __toCommonJS(musicQueue_util_exports);
var import_music = require("./music.constants.js");
const EARLY_TOLERANCE_MS = 2e3;
function currentTrack(state) {
  return state.tracks[state.index] ?? null;
}
function enqueue(state, tracks) {
  return { ...state, tracks: [...state.tracks, ...tracks] };
}
function enqueueNext(state, tracks) {
  const at = state.index + 1;
  return { ...state, tracks: [...state.tracks.slice(0, at), ...tracks, ...state.tracks.slice(at)] };
}
function addTracks(state, tracks, options) {
  if (options.idle) return { state: enqueue(state, tracks), start: state.tracks.length };
  return { state: options.next ? enqueueNext(state, tracks) : enqueue(state, tracks), start: null };
}
function finished(state) {
  return { ...state, index: state.tracks.length };
}
function removeAt(state, position) {
  if (position < 0 || position >= state.tracks.length) return state;
  const tracks = state.tracks.filter((_, at) => at !== position);
  const index = position < state.index ? state.index - 1 : state.index;
  return { ...state, tracks, index };
}
function clearUpcoming(state) {
  return { ...state, tracks: state.tracks.slice(0, state.index + 1) };
}
function shuffleUpcoming(state, random = Math.random) {
  const played = state.tracks.slice(0, state.index + 1);
  const upcoming = [...state.tracks.slice(state.index + 1)];
  for (let at = upcoming.length - 1; at > 0; at--) {
    const swap = Math.floor(random() * (at + 1));
    [upcoming[at], upcoming[swap]] = [upcoming[swap], upcoming[at]];
  }
  return { ...state, tracks: [...played, ...upcoming] };
}
function nextIndex(state, leftEarly) {
  if (state.tracks.length === 0) return null;
  if (state.loop === "track" && state.index >= 0 && !leftEarly) return state.index;
  const following = state.index + 1;
  if (following < state.tracks.length) return following;
  return state.loop === "queue" ? 0 : null;
}
function endedEarly(playedMs, expectedMs, tolerance = EARLY_TOLERANCE_MS) {
  if (expectedMs === null || expectedMs <= 0) return false;
  return playedMs + tolerance < expectedMs;
}
function decideOnIdle(input) {
  const {
    state,
    playedMs,
    expectedMs,
    attempts,
    stopping = false,
    skipped = false,
    attemptsAllowed = import_music.MAX_TRACK_ATTEMPTS
  } = input;
  if (stopping) return { action: "stop", reason: "requested" };
  const brokeEarly = !skipped && endedEarly(playedMs, expectedMs);
  if (brokeEarly && attempts < attemptsAllowed) return { action: "retry", attempt: attempts + 1 };
  const following = nextIndex(state, skipped || brokeEarly);
  return following === null ? { action: "stop", reason: "empty" } : { action: "play", index: following };
}
function upcomingPage(state, page, perPage = 5) {
  const upcoming = state.tracks.map((track, position) => ({ position, track })).filter(({ position }) => position > state.index);
  const pageCount = Math.max(1, Math.ceil(upcoming.length / perPage));
  const clamped = Math.min(Math.max(page, 0), pageCount - 1);
  return { entries: upcoming.slice(clamped * perPage, clamped * perPage + perPage), page: clamped, pageCount };
}
function totalDurationMs(tracks) {
  if (tracks.some((track) => track.durationMs === null)) return null;
  return tracks.reduce((sum, track) => sum + (track.durationMs ?? 0), 0);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addTracks,
  clearUpcoming,
  currentTrack,
  decideOnIdle,
  endedEarly,
  finished,
  removeAt,
  shuffleUpcoming,
  totalDurationMs,
  upcomingPage
});
//# sourceMappingURL=musicQueue.util.js.map