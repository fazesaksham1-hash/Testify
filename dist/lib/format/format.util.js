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
var format_util_exports = {};
__export(format_util_exports, {
  blockquote: () => blockquote,
  capitalise: () => capitalise,
  discordTime: () => discordTime,
  escapeMarkdown: () => escapeMarkdown,
  formatBytes: () => formatBytes,
  formatClock: () => formatClock,
  formatDuration: () => formatDuration,
  formatDurationLong: () => formatDurationLong,
  formatNumber: () => formatNumber,
  formatUptime: () => formatUptime,
  humanisePermission: () => humanisePermission,
  mentionOf: () => mentionOf,
  ordinal: () => ordinal,
  progressBar: () => progressBar,
  titleCase: () => titleCase,
  truncate: () => truncate
});
module.exports = __toCommonJS(format_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_shared = require("@testify/shared");
function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "0s";
  const days = Math.floor(ms / import_constants.DAY_MS);
  const hours = Math.floor(ms % import_constants.DAY_MS / import_constants.HOUR_MS);
  const minutes = Math.floor(ms % import_constants.HOUR_MS / import_constants.MINUTE_MS);
  const seconds = Math.floor(ms % import_constants.MINUTE_MS / import_constants.SECOND_MS);
  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);
  return parts.join(" ");
}
function formatClock(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "0:00";
  const total = Math.floor(ms / import_constants.SECOND_MS);
  const hours = Math.floor(total / (import_constants.HOUR_MS / import_constants.SECOND_MS));
  const minutes = Math.floor(total % (import_constants.HOUR_MS / import_constants.SECOND_MS) / (import_constants.MINUTE_MS / import_constants.SECOND_MS));
  const seconds = total % (import_constants.MINUTE_MS / import_constants.SECOND_MS);
  const pad = (value) => String(value).padStart(2, "0");
  return hours > 0 ? `${String(hours)}:${pad(minutes)}:${pad(seconds)}` : `${String(minutes)}:${pad(seconds)}`;
}
function formatDurationLong(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "0 seconds";
  const units = [
    [import_constants.DAY_MS, "day"],
    [import_constants.HOUR_MS, "hour"],
    [import_constants.MINUTE_MS, "minute"],
    [import_constants.SECOND_MS, "second"]
  ];
  const parts = [];
  let remaining = ms;
  for (const [size, label] of units) {
    const value = Math.floor(remaining / size);
    remaining %= size;
    if (value > 0) parts.push(`${value} ${label}${value === 1 ? "" : "s"}`);
  }
  return parts.length > 0 ? parts.join(", ") : "0 seconds";
}
function formatUptime(startedAt, now = Date.now()) {
  return formatDurationLong(now - startedAt);
}
function ordinal(n) {
  const abs = Math.abs(Math.trunc(n));
  const lastTwo = abs % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  switch (abs % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}
function formatNumber(n) {
  return n.toLocaleString("en-US");
}
function formatBytes(bytes) {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}
function mentionOf(userId) {
  return userId === import_shared.DELETED_USER_ID ? import_shared.DELETED_USER_NAME : `<@${userId}>`;
}
function discordTime(date, style = "f") {
  const seconds = Math.floor((date instanceof Date ? date.getTime() : date) / 1e3);
  return `<t:${seconds}:${style}>`;
}
function blockquote(text) {
  return text.split("\n").map((line) => `> ${line}`).join("\n");
}
function truncate(text, max) {
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1))}\u2026`;
}
function escapeMarkdown(text) {
  return (0, import_discord.escapeMarkdown)(text, { heading: true, bulletedList: true, numberedList: true, maskedLink: true });
}
function capitalise(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
function titleCase(text) {
  return text.split(/[\s_-]+/).filter(Boolean).map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
}
function humanisePermission(flag) {
  return flag.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().trim();
}
function progressBar(value, total, size = 20) {
  if (total <= 0) return "\u25AC".repeat(size);
  const ratio = Math.min(1, Math.max(0, value / total));
  const position = Math.min(size - 1, Math.floor(ratio * size));
  return `${"\u25AC".repeat(position)}\u{1F518}${"\u25AC".repeat(size - position - 1)}`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  blockquote,
  capitalise,
  discordTime,
  escapeMarkdown,
  formatBytes,
  formatClock,
  formatDuration,
  formatDurationLong,
  formatNumber,
  formatUptime,
  humanisePermission,
  mentionOf,
  ordinal,
  progressBar,
  titleCase,
  truncate
});
//# sourceMappingURL=format.util.js.map