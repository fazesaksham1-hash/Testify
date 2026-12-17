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
var scheduledMessages_constants_exports = {};
__export(scheduledMessages_constants_exports, {
  SCHEDULE_COMMAND: () => SCHEDULE_COMMAND,
  SCHEDULE_PANEL_ID: () => SCHEDULE_PANEL_ID,
  SCHEDULE_TIMING: () => SCHEDULE_TIMING
});
module.exports = __toCommonJS(scheduledMessages_constants_exports);
var import_constants = require("../../config/constants.js");
var import_shared = require("@testify/shared");
const SCHEDULE_COMMAND = "schedule";
const SCHEDULE_PANEL_ID = "schedule";
const SCHEDULE_TIMING = {
  /** How long a post may hold its message before another run may try it again. */
  leaseMs: 2 * import_constants.MINUTE_MS,
  lateByMs: import_shared.SCHEDULE_LIMITS.lateByMinutes * import_constants.MINUTE_MS,
  /** How many posts one run of the job sends, so a backlog cannot hold the loop. */
  perRun: 25
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SCHEDULE_COMMAND,
  SCHEDULE_PANEL_ID,
  SCHEDULE_TIMING
});
//# sourceMappingURL=scheduledMessages.constants.js.map