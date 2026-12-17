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
var duration_util_exports = {};
__export(duration_util_exports, {
  parseDuration: () => parseDuration
});
module.exports = __toCommonJS(duration_util_exports);
var import_constants = require("../../config/constants.js");
const UNITS = {
  s: import_constants.SECOND_MS,
  sec: import_constants.SECOND_MS,
  secs: import_constants.SECOND_MS,
  second: import_constants.SECOND_MS,
  seconds: import_constants.SECOND_MS,
  m: import_constants.MINUTE_MS,
  min: import_constants.MINUTE_MS,
  mins: import_constants.MINUTE_MS,
  minute: import_constants.MINUTE_MS,
  minutes: import_constants.MINUTE_MS,
  h: import_constants.HOUR_MS,
  hr: import_constants.HOUR_MS,
  hrs: import_constants.HOUR_MS,
  hour: import_constants.HOUR_MS,
  hours: import_constants.HOUR_MS,
  d: import_constants.DAY_MS,
  day: import_constants.DAY_MS,
  days: import_constants.DAY_MS,
  w: import_constants.WEEK_MS,
  week: import_constants.WEEK_MS,
  weeks: import_constants.WEEK_MS
};
const PATTERN = /(\d+(?:\.\d+)?)\s*([a-z]+)/gi;
const MAX_INPUT = 100;
function parseDuration(input) {
  const trimmed = input.trim().toLowerCase();
  if (trimmed.length === 0 || trimmed.length > MAX_INPUT) return null;
  if (/^\d+$/.test(trimmed)) return Number.parseInt(trimmed, 10) * import_constants.SECOND_MS;
  let total = 0;
  let matched = false;
  for (const match of trimmed.matchAll(PATTERN)) {
    const amount = Number.parseFloat(match[1]);
    const unit = UNITS[match[2]];
    if (unit === void 0 || Number.isNaN(amount)) return null;
    total += amount * unit;
    matched = true;
  }
  return matched ? Math.round(total) : null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  parseDuration
});
//# sourceMappingURL=duration.util.js.map