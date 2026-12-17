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
var musicQuery_util_exports = {};
__export(musicQuery_util_exports, {
  isPlaylistUrl: () => isPlaylistUrl,
  resolveQuery: () => resolveQuery,
  sourceOfHost: () => sourceOfHost
});
module.exports = __toCommonJS(musicQuery_util_exports);
const HOSTS = [
  { pattern: /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i, source: "youtube" },
  { pattern: /(^|\.)soundcloud\.com$/i, source: "soundcloud" },
  { pattern: /(^|\.)spotify\.com$/i, source: "spotify" }
];
const PREFIXES = [
  { prefix: "yt:", source: "youtube" },
  { prefix: "sc:", source: "soundcloud" }
];
function withoutRootDot(hostname) {
  return hostname.endsWith(".") ? hostname.slice(0, -1) : hostname;
}
function sourceOfHost(hostname) {
  const host = withoutRootDot(hostname);
  return HOSTS.find((entry) => entry.pattern.test(host))?.source ?? "other";
}
function resolveQuery(raw) {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const url = asUrl(trimmed);
  if (url !== null) return { kind: "url", url: url.toString(), source: sourceOfHost(url.hostname) };
  for (const { prefix, source } of PREFIXES) {
    if (trimmed.toLowerCase().startsWith(prefix)) {
      const terms = trimmed.slice(prefix.length).trim();
      return terms === "" ? null : { kind: "search", terms, source, named: true };
    }
  }
  return { kind: "search", terms: trimmed, source: "youtube" };
}
const LOCAL_NAME = /(?:^|\.)(?:localhost|local|internal|lan|home\.arpa)$/i;
function isLocalHost(hostname) {
  const host = withoutRootDot(hostname);
  return host.startsWith("[") || /^[\d.]+$/.test(host) || !host.includes(".") || LOCAL_NAME.test(host);
}
function asUrl(value) {
  if (!/^https?:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return isLocalHost(url.hostname) ? null : url;
  } catch {
    return null;
  }
}
function isPlaylistUrl(url) {
  const parsed = asUrl(url);
  if (parsed === null) return false;
  const source = sourceOfHost(parsed.hostname);
  if (source === "youtube") {
    return parsed.pathname === "/playlist" || parsed.searchParams.has("list") && !parsed.searchParams.has("v");
  }
  if (source === "soundcloud") return parsed.pathname.includes("/sets/");
  if (source === "spotify") return /\/(playlist|album)\//.test(parsed.pathname);
  return false;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  isPlaylistUrl,
  resolveQuery,
  sourceOfHost
});
//# sourceMappingURL=musicQuery.util.js.map