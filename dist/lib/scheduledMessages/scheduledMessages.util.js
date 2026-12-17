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
var scheduledMessages_util_exports = {};
__export(scheduledMessages_util_exports, {
  REPEAT_LABELS: () => REPEAT_LABELS,
  nextAfter: () => nextAfter,
  nextRepeat: () => nextRepeat
});
module.exports = __toCommonJS(scheduledMessages_util_exports);
var import_constants = require("../../config/constants.js");
var import_shared = require("@testify/shared");
const REPEAT_LABELS = {
  once: "Once",
  daily: "Every day",
  weekly: "Every week"
};
const EVERY = { daily: import_constants.DAY_MS, weekly: import_constants.WEEK_MS };
function nextAfter(at, repeat, now) {
  if (repeat === "once") return null;
  const step = EVERY[repeat];
  const behind = now.getTime() - at.getTime();
  const steps = behind < 0 ? 1 : Math.floor(behind / step) + 1;
  return new Date(at.getTime() + steps * step);
}
function nextRepeat(repeat) {
  return import_shared.SCHEDULE_REPEATS[(import_shared.SCHEDULE_REPEATS.indexOf(repeat) + 1) % import_shared.SCHEDULE_REPEATS.length] ?? "once";
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  REPEAT_LABELS,
  nextAfter,
  nextRepeat
});
//# sourceMappingURL=scheduledMessages.util.js.map