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
var musicControls_util_exports = {};
__export(musicControls_util_exports, {
  loopPlayer: () => loopPlayer,
  pausePlayer: () => pausePlayer,
  resumePlayer: () => resumePlayer,
  setPlayerVolume: () => setPlayerVolume,
  shufflePlayer: () => shufflePlayer,
  skipTrack: () => skipTrack,
  stopPlayer: () => stopPlayer
});
module.exports = __toCommonJS(musicControls_util_exports);
var import_errors = require("../../core/errors.js");
var import_musicActions = require("./musicActions.util.js");
var import_musicQueue = require("./musicQueue.util.js");
function pausePlayer(session) {
  if (!session.pause()) throw new import_errors.UserFacingError("Nothing is playing.");
  return "Paused.";
}
function resumePlayer(session) {
  if (!session.resume()) throw new import_errors.UserFacingError("Nothing is paused.");
  return "Resumed.";
}
function skipTrack(session) {
  const track = (0, import_musicQueue.currentTrack)(session.queue);
  if (track === null) throw new import_errors.UserFacingError("Nothing is playing.");
  session.skip();
  return `Skipped **${track.title}**.`;
}
function stopPlayer(session) {
  session.stop();
  return "Stopped.";
}
function loopPlayer(session, mode) {
  session.setLoop(mode);
  return `Loop set to **${mode}**.`;
}
function shufflePlayer(session) {
  session.queue = (0, import_musicQueue.shuffleUpcoming)(session.queue);
  return "Shuffled the rest of the queue.";
}
function setPlayerVolume(session, percent) {
  (0, import_musicActions.requireVolumeControl)(session);
  return `Volume set to **${String(session.setVolume(percent))}%**. It takes a moment to take effect.`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  loopPlayer,
  pausePlayer,
  resumePlayer,
  setPlayerVolume,
  shufflePlayer,
  skipTrack,
  stopPlayer
});
//# sourceMappingURL=musicControls.util.js.map