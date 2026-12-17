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
var musicFormat_util_exports = {};
__export(musicFormat_util_exports, {
  clampVolume: () => clampVolume,
  planStream: () => planStream
});
module.exports = __toCommonJS(musicFormat_util_exports);
var import_music = require("./music.constants.js");
function clampVolume(volume) {
  if (!Number.isFinite(volume)) return import_music.UNITY_VOLUME;
  return Math.min(import_music.MAX_VOLUME, Math.max(import_music.MIN_VOLUME, Math.round(volume)));
}
function isAudioOnly(format) {
  return (format.vcodec ?? "none") === "none" && (format.acodec ?? "none") !== "none";
}
function isProgressive(format) {
  const protocol = format.protocol ?? "https";
  return protocol === "https" || protocol === "http";
}
function shapeOf(format) {
  if ((format.acodec ?? "").split(".")[0] !== "opus") return null;
  const ext = (format.ext ?? "").toLowerCase();
  if (ext === "webm") return "webm-opus";
  if (ext === "opus" || ext === "ogg") return "ogg-opus";
  return null;
}
function bitrateOf(format) {
  return format.abr ?? format.tbr ?? 0;
}
function bestFirst(formats) {
  return formats.map((format, position) => ({ format, position })).sort((a, b) => bitrateOf(b.format) - bitrateOf(a.format) || b.position - a.position).map(({ format }) => format);
}
function inOriginalVoice(formats) {
  const rank = (format) => format.language_preference ?? -1;
  const best = Math.max(...formats.map(rank));
  return formats.filter((format) => rank(format) === best);
}
function planWithin(audio, options) {
  if (options.filtered !== true) {
    const passthrough = bestFirst(audio.filter((format) => isProgressive(format) && shapeOf(format) !== null)).at(0);
    const shape = passthrough === void 0 ? null : shapeOf(passthrough);
    if (passthrough !== void 0 && shape !== null) return { formatId: passthrough.format_id, shape };
  }
  if (!options.ffmpeg) return null;
  const progressive = bestFirst(audio.filter(isProgressive)).at(0);
  const best = progressive ?? bestFirst(audio).at(0);
  return best === void 0 ? null : { formatId: best.format_id, shape: "transcode" };
}
function planStream(formats, options) {
  const audio = formats.filter(isAudioOnly);
  return planWithin(inOriginalVoice(audio), options) ?? planWithin(audio, options);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clampVolume,
  planStream
});
//# sourceMappingURL=musicFormat.util.js.map