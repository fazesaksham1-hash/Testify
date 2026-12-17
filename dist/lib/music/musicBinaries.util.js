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
var musicBinaries_util_exports = {};
__export(musicBinaries_util_exports, {
  ageInDays: () => ageInDays,
  candidatesFor: () => candidatesFor,
  findBinaries: () => findBinaries,
  locate: () => locate,
  locateYtDlp: () => locateYtDlp,
  pickNewest: () => pickNewest,
  runs: () => runs,
  statusLines: () => statusLines
});
module.exports = __toCommonJS(musicBinaries_util_exports);
var import_node_child_process = require("node:child_process");
var import_node_path = require("node:path");
var import_constants = require("../../config/constants.js");
var import_paths = require("../../core/paths.js");
const STALE_AFTER_DAYS = 30;
const VERSION_FLAG = { "yt-dlp": "--version", ffmpeg: "-version" };
const runs = (path, args) => {
  const attempt = (0, import_node_child_process.spawnSync)(path, args, { encoding: "utf8", timeout: 1e4, windowsHide: true });
  return attempt.error === void 0 && attempt.status === 0;
};
function packaged(name, executable, root) {
  const inModules = (...segments) => (0, import_node_path.join)(root, "node_modules", ...segments);
  if (name === "yt-dlp") return [inModules("youtube-dl-exec", "bin", executable)];
  if (name === "ffmpeg") return [inModules("ffmpeg-static", executable)];
  return [];
}
function candidatesFor(name, configured, pathVar = process.env.PATH ?? "", root = (0, import_paths.repoRoot)()) {
  const executables = process.platform === "win32" ? [`${name}.exe`, name] : [name];
  const onPath = pathVar.split(import_node_path.delimiter).filter((entry) => entry !== "").flatMap((entry) => executables.map((executable) => (0, import_node_path.join)(entry, executable)));
  return [
    ...configured === void 0 ? [] : [configured],
    ...onPath,
    ...executables.flatMap((executable) => packaged(name, executable, root)),
    // Resolved from the repository rather than the working directory, which a start script can change.
    ...executables.map((executable) => (0, import_node_path.join)(root, "bin", executable))
  ];
}
function locate(name, configured, probe = runs) {
  const args = [VERSION_FLAG[name] ?? "--version"];
  return candidatesFor(name, configured).find((candidate) => probe(candidate, args)) ?? null;
}
const readVersion = (path) => {
  const attempt = (0, import_node_child_process.spawnSync)(path, [VERSION_FLAG["yt-dlp"] ?? "--version"], {
    encoding: "utf8",
    timeout: 1e4,
    windowsHide: true
  });
  if (attempt.error !== void 0 || attempt.status !== 0) return null;
  const first = attempt.stdout.trim().split("\n")[0]?.trim() ?? "";
  return first === "" ? null : first;
};
function releaseDateOf(version) {
  const match = /^(\d{4})\.(\d{1,2})\.(\d{1,2})/.exec(version.trim());
  if (match === null) return null;
  const [, year = "", month = "", day = ""] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return Number.isNaN(date.getTime()) ? null : date;
}
function versionKey(version) {
  const parts = version.trim().split(".").map((part) => part.padStart(6, "0"));
  return parts.join(".");
}
function ageInDays(version, now = Date.now()) {
  const released = releaseDateOf(version);
  if (released === null) return null;
  return Math.max(0, Math.floor((now - released.getTime()) / import_constants.DAY_MS));
}
function pickNewest(found) {
  let best = null;
  for (const candidate of found) {
    if (best === null || versionKey(candidate.version) > versionKey(best.version)) best = candidate;
  }
  return best;
}
function locateYtDlp(configured, version = readVersion, pathVar = process.env.PATH ?? "", root = (0, import_paths.repoRoot)()) {
  if (configured !== void 0) {
    const own = version(configured);
    if (own !== null) return { path: configured, version: own };
  }
  const found = candidatesFor("yt-dlp", void 0, pathVar, root).flatMap((path) => {
    const reported = version(path);
    return reported === null ? [] : [{ path, version: reported }];
  });
  return pickNewest(found);
}
function findBinaries(env, probes = {}) {
  const ytDlp = locateYtDlp(env.MUSIC_YTDLP_PATH, probes.version);
  return {
    ytDlp: ytDlp?.path ?? null,
    ffmpeg: locate("ffmpeg", env.MUSIC_FFMPEG_PATH, probes.runs),
    ytDlpVersion: ytDlp?.version ?? null
  };
}
function statusLines(found, now = Date.now()) {
  const lines = [];
  const version = found.ytDlpVersion ?? null;
  const age = version === null ? null : ageInDays(version, now);
  if (found.ytDlp === null) {
    lines.push("\u2717 **yt-dlp** \u2014 not found. Run `npm run music:setup` on the host.");
  } else {
    const aged = version === null ? "" : ` ${version}${age === null ? "" : ` (${String(age)} days old)`}`;
    lines.push(`\u2713 **yt-dlp**${aged} \u2014 \`${found.ytDlp}\``);
  }
  lines.push(found.ffmpeg === null ? "\u2717 **FFmpeg** \u2014 not found" : `\u2713 **FFmpeg** \u2014 \`${found.ffmpeg}\``);
  if (age !== null && age > STALE_AFTER_DAYS) {
    lines.push(
      "-# \u26A0\uFE0F YouTube changes often, and an extractor this old is the usual cause of `HTTP Error 403`. Run `npm run music:setup` on the host, then restart the bot."
    );
  }
  if (found.ffmpeg === null) {
    lines.push("-# Without FFmpeg, tracks not already in Opus cannot play and the volume cannot be changed.");
  }
  return lines;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ageInDays,
  candidatesFor,
  findBinaries,
  locate,
  locateYtDlp,
  pickNewest,
  runs,
  statusLines
});
//# sourceMappingURL=musicBinaries.util.js.map