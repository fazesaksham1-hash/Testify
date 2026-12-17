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
var musicProblem_util_exports = {};
__export(musicProblem_util_exports, {
  aboutTheTrack: () => aboutTheTrack,
  classifyProblem: () => classifyProblem
});
module.exports = __toCommonJS(musicProblem_util_exports);
const PATTERNS = [
  {
    kind: "bot-check",
    pattern: /sign in to confirm|not a bot/i,
    advice: "YouTube asked this host to prove it is not a bot, so it would not hand over the audio."
  },
  {
    // YouTube's own wording, passed through by yt-dlp, when it stops trusting the session a request came with.
    kind: "session",
    pattern: /page needs to be reloaded/i,
    advice: "YouTube would not hand over the audio just now \u2014 it stopped trusting this host's session."
  },
  {
    kind: "drm",
    pattern: /DRM protected/i,
    advice: "That track is DRM-protected, so no bot can play it. Try another upload of the same song."
  },
  {
    kind: "unavailable",
    pattern: /video unavailable|private video|removed by the uploader|not available in your country|members-only/i,
    advice: "That video is unavailable \u2014 private, removed, or blocked where the bot is hosted."
  },
  {
    kind: "forbidden",
    pattern: /HTTP Error 403|403: Forbidden/i,
    advice: "YouTube refused the download. An out-of-date yt-dlp is the usual cause \u2014 run `npm run music:setup` on the host."
  },
  {
    // yt-dlp's wording when a fragmented stream's pieces cannot be written, which no retry can change.
    kind: "disk",
    pattern: /unable to open for writing|permission denied|no space left on device|read-only file system/i,
    advice: "The bot could not save the download on its host \u2014 the system's temporary folder is full or not writable."
  }
];
function aboutTheTrack(problem) {
  return problem?.kind === "unavailable" || problem?.kind === "drm";
}
function classifyProblem(message) {
  const match = PATTERNS.find(({ pattern }) => pattern.test(message));
  return match === void 0 ? null : { kind: match.kind, advice: match.advice };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  aboutTheTrack,
  classifyProblem
});
//# sourceMappingURL=musicProblem.util.js.map