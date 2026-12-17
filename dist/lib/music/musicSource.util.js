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
var musicSource_util_exports = {};
__export(musicSource_util_exports, {
  MusicProblemError: () => MusicProblemError,
  PLAYLIST_LIMIT: () => PLAYLIST_LIMIT,
  SOUNDCLOUD_SEARCH_DEPTH: () => SOUNDCLOUD_SEARCH_DEPTH,
  TRANSCODE_BITRATE: () => TRANSCODE_BITRATE,
  argumentsFor: () => argumentsFor,
  describeTrack: () => describeTrack,
  ffmpegArgs: () => ffmpegArgs,
  forgetDescription: () => forgetDescription,
  openStream: () => openStream,
  parseJsonLines: () => parseJsonLines,
  resolveTracks: () => resolveTracks,
  sweepScratchFolders: () => sweepScratchFolders,
  trackFromInfo: () => trackFromInfo,
  tracksFromInfo: () => tracksFromInfo,
  ytDlpStreamArgs: () => ytDlpStreamArgs
});
module.exports = __toCommonJS(musicSource_util_exports);
var import_node_child_process = require("node:child_process");
var import_node_fs = require("node:fs");
var import_promises = require("node:fs/promises");
var import_node_os = require("node:os");
var import_node_path = require("node:path");
var import_node_stream = require("node:stream");
var import_errors = require("../../core/errors.js");
var import_serviceHealth = require("../infra/serviceHealth.util.js");
var import_music = require("./music.constants.js");
var import_musicFormat = require("./musicFormat.util.js");
var import_musicProblem = require("./musicProblem.util.js");
var import_musicQuery = require("./musicQuery.util.js");
const RESOLVE_TIMEOUT_MS = 3e4;
const PLAYLIST_LIMIT = 100;
function addressOf(info) {
  return info.webpage_url ?? info.original_url ?? info.url ?? null;
}
function trackFromInfo(info, requestedBy, source) {
  const url = addressOf(info);
  if (url === null || url === "") return null;
  const title = info.title ?? "Unknown track";
  const durationSeconds = info.is_live === true ? null : info.duration ?? null;
  return {
    url,
    title,
    author: info.uploader ?? info.channel ?? null,
    durationMs: durationSeconds === null || durationSeconds <= 0 ? null : Math.round(durationSeconds * 1e3),
    thumbnail: info.thumbnail ?? null,
    source,
    requestedBy
  };
}
function tracksFromInfo(info, requestedBy, source, limit = PLAYLIST_LIMIT) {
  const entries = info.entries ?? null;
  const list = entries === null ? [info] : entries.slice(0, limit);
  return list.map((entry) => trackFromInfo(entry, requestedBy, source)).filter((track) => track !== null);
}
class MusicProblemError extends import_errors.UserFacingError {
  constructor(problem, hint) {
    super(hint === void 0 ? problem.advice : `${problem.advice} ${hint}`);
    this.problem = problem;
  }
  problem;
}
const SITE_EXTRACTORS = ["--use-extractors", "default,-generic"];
function argumentsFor(query, results = import_music.SEARCH_RESULTS) {
  if (query.kind === "url") return [query.url];
  const prefix = query.source === "soundcloud" ? "scsearch" : "ytsearch";
  return [`${prefix}${String(results)}:${query.terms}`];
}
async function runYtDlp(binary, args, timeoutMs = RESOLVE_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    const child = (0, import_node_child_process.spawn)(binary, args, { stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`yt-dlp timed out after ${String(timeoutMs)}ms`));
    }, timeoutMs);
    let out = "";
    let err = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => out += chunk);
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk) => err += chunk);
    child.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.once("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(out);
      else reject(new Error(err.trim() === "" ? `yt-dlp exited ${String(code)}` : err.trim()));
    });
  });
}
function blamesSource(error) {
  return !(0, import_musicProblem.aboutTheTrack)((0, import_musicProblem.classifyProblem)((0, import_errors.toError)(error).message));
}
function askSource(source, binary, args) {
  if (source !== "youtube" && source !== "soundcloud") return runYtDlp(binary, args);
  return (0, import_serviceHealth.observe)(import_music.MUSIC_SOURCE_NAMES[source], () => runYtDlp(binary, args), { blame: blamesSource });
}
function sourceOfUrl(url) {
  try {
    return (0, import_musicQuery.sourceOfHost)(new URL(url).hostname);
  } catch {
    return "other";
  }
}
function parseJsonLines(stdout) {
  return stdout.split("\n").map((line) => line.trim()).filter((line) => line.startsWith("{")).flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
}
const SOUNDCLOUD_SEARCH_DEPTH = 5;
const NOTHING_PLAYABLE = {
  kind: "drm",
  advice: "Everything SoundCloud found for that is DRM-protected, so no bot can play it. Try a different search."
};
function isPlayable(info) {
  return Array.isArray(info.formats) && info.formats.length > 0;
}
function skipsLocked(query, flat) {
  return query.kind === "search" && query.source === "soundcloud" && !flat;
}
async function resolveTracks(query, requestedBy, binaries, options = {}) {
  if (binaries.ytDlp === null) {
    throw new import_errors.UserFacingError("Music needs `yt-dlp`, which is not installed. Run `npm run music:setup` on the host.");
  }
  const flat = options.flat === true;
  const skipping = skipsLocked(query, flat);
  const results = skipping ? Math.max(options.results ?? import_music.SEARCH_RESULTS, SOUNDCLOUD_SEARCH_DEPTH) : options.results;
  const args = [
    "--dump-json",
    "--no-warnings",
    "--no-progress",
    "--ignore-config",
    ...SITE_EXTRACTORS,
    ...flat ? ["--flat-playlist"] : ["--no-playlist"],
    ...skipping ? ["--ignore-no-formats-error"] : [],
    ...argumentsFor(query, results)
  ];
  let stdout;
  try {
    stdout = await askSource(query.source, binaries.ytDlp, args);
  } catch (error) {
    const problem = (0, import_musicProblem.classifyProblem)((0, import_errors.toError)(error).message);
    if (problem !== null) throw new MusicProblemError(problem);
    throw error;
  }
  const documents = parseJsonLines(stdout);
  const usable = skipping ? documents.filter(isPlayable) : documents;
  if (usable.length === 0 && documents.length > 0) throw new MusicProblemError(NOTHING_PLAYABLE);
  return usable.flatMap((info) => tracksFromInfo(info, requestedBy, query.source));
}
const DESCRIBED_TTL_MS = 6e5;
const DESCRIBED_MAX = 100;
const described = /* @__PURE__ */ new Map();
function describedKey(url, binary) {
  return `${binary}
${url}`;
}
function forgetDescription(url, binaries) {
  if (binaries.ytDlp !== null) described.delete(describedKey(url, binaries.ytDlp));
}
async function describeTrack(url, binaries, now = Date.now()) {
  if (binaries.ytDlp === null) return null;
  const key = describedKey(url, binaries.ytDlp);
  const cached = described.get(key);
  if (cached !== void 0 && now - cached.at < DESCRIBED_TTL_MS) return cached.info;
  const stdout = await askSource(sourceOfUrl(url), binaries.ytDlp, [
    "--dump-single-json",
    "--no-warnings",
    "--no-progress",
    "--ignore-config",
    ...SITE_EXTRACTORS,
    "--no-playlist",
    url
  ]);
  const info = parseJsonLines(stdout).at(0) ?? null;
  if (info === null) return null;
  described.delete(key);
  described.set(key, { info, at: now });
  if (described.size > DESCRIBED_MAX) {
    const oldest = described.keys().next();
    if (oldest.done !== true) described.delete(oldest.value);
  }
  return info;
}
const BUFFER_BYTES = 1 << 24;
const PROBLEM_TAIL = 500;
function ytDlpStreamArgs(formatId, url) {
  return [
    "--quiet",
    "--no-warnings",
    "--no-progress",
    "--ignore-config",
    ...SITE_EXTRACTORS,
    "--no-playlist",
    "--retries",
    "10",
    "--fragment-retries",
    "10",
    "--socket-timeout",
    "30",
    "-f",
    formatId,
    "-o",
    "-",
    url
  ];
}
const SCRATCH_PREFIX = "testify-music-";
function scratchFolder() {
  try {
    return (0, import_node_fs.mkdtempSync)((0, import_node_path.join)((0, import_node_os.tmpdir)(), `${SCRATCH_PREFIX}${String(process.pid)}-`));
  } catch {
    return void 0;
  }
}
function isRunning(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}
async function sweepScratchFolders(root = (0, import_node_os.tmpdir)(), startedAt = Date.now() - process.uptime() * 1e3) {
  const stranded = async (name) => {
    const pid = Number(new RegExp(`^${SCRATCH_PREFIX}(\\d+)-`).exec(name)?.[1]);
    if (!Number.isInteger(pid)) return false;
    const path = (0, import_node_path.join)(root, name);
    if (pid === process.pid ? (await (0, import_promises.stat)(path)).mtimeMs >= startedAt : isRunning(pid)) return false;
    await (0, import_promises.rm)(path, { recursive: true, force: true });
    return true;
  };
  const outcomes = await Promise.allSettled((await (0, import_promises.readdir)(root)).map(stranded));
  return outcomes.filter((outcome) => outcome.status === "fulfilled" && outcome.value).length;
}
function buffer(source) {
  const sink = new import_node_stream.PassThrough({ highWaterMark: BUFFER_BYTES });
  source.on("error", (error) => sink.destroy(error));
  source.pipe(sink);
  return sink;
}
const TRANSCODE_BITRATE = "160k";
function ffmpegArgs(options = {}) {
  const seekMs = Math.max(0, Math.round(options.seekMs ?? 0));
  const volume = (0, import_musicFormat.clampVolume)(options.volume ?? import_music.UNITY_VOLUME);
  return [
    "-hide_banner",
    "-loglevel",
    "error",
    ...seekMs > 0 ? ["-ss", (seekMs / 1e3).toFixed(3)] : [],
    "-i",
    "pipe:0",
    "-vn",
    ...volume === import_music.UNITY_VOLUME ? [] : ["-af", `volume=${(volume / 100).toFixed(3)}`],
    "-c:a",
    "libopus",
    "-b:a",
    TRANSCODE_BITRATE,
    "-ar",
    "48000",
    "-ac",
    "2",
    "-f",
    "opus",
    "pipe:1"
  ];
}
function openStream(url, plan, binaries, options = {}) {
  if (binaries.ytDlp === null) throw new import_errors.UserFacingError("Music needs `yt-dlp`, which is not installed.");
  const ffmpeg = plan.shape === "transcode" ? binaries.ffmpeg : void 0;
  if (ffmpeg === null) throw new import_errors.UserFacingError("That track needs FFmpeg to play, and it is not installed.");
  const scratch = scratchFolder();
  const source = (0, import_node_child_process.spawn)(binaries.ytDlp, ytDlpStreamArgs(plan.formatId, url), {
    cwd: scratch,
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true
  });
  let complaint = "";
  source.stderr.setEncoding("utf8");
  source.stderr.on("data", (chunk) => complaint = `${complaint}${chunk}`.slice(-PROBLEM_TAIL));
  source.once("close", (code) => {
    if (scratch !== void 0) void (0, import_promises.rm)(scratch, { recursive: true, force: true }).catch(() => void 0);
    if (code !== 0 && code !== null)
      options.onProblem?.(complaint.trim() === "" ? `yt-dlp exited ${String(code)}` : complaint.trim());
  });
  if (ffmpeg === void 0) {
    const stream2 = buffer(source.stdout);
    return {
      stream: stream2,
      plan,
      // Kill the whole tree, since a surviving child keeps the pipe open.
      close: () => {
        source.kill("SIGKILL");
        source.stdout.destroy();
        stream2.destroy();
      }
    };
  }
  const transcoder = (0, import_node_child_process.spawn)(ffmpeg, ffmpegArgs(options), {
    stdio: ["pipe", "pipe", "ignore"],
    windowsHide: true
  });
  source.stdout.pipe(transcoder.stdin);
  source.stdout.on("error", () => transcoder.kill("SIGKILL"));
  transcoder.stdin.on("error", () => source.kill("SIGKILL"));
  const stream = buffer(transcoder.stdout);
  return {
    stream,
    plan,
    close: () => {
      source.kill("SIGKILL");
      transcoder.kill("SIGKILL");
      source.stdout.destroy();
      transcoder.stdout.destroy();
      stream.destroy();
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MusicProblemError,
  PLAYLIST_LIMIT,
  SOUNDCLOUD_SEARCH_DEPTH,
  TRANSCODE_BITRATE,
  argumentsFor,
  describeTrack,
  ffmpegArgs,
  forgetDescription,
  openStream,
  parseJsonLines,
  resolveTracks,
  sweepScratchFolders,
  trackFromInfo,
  tracksFromInfo,
  ytDlpStreamArgs
});
//# sourceMappingURL=musicSource.util.js.map