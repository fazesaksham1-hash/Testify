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
var reminders_constants_exports = {};
__export(reminders_constants_exports, {
  REMINDER_ID: () => REMINDER_ID,
  REMINDER_LIMITS: () => REMINDER_LIMITS
});
module.exports = __toCommonJS(reminders_constants_exports);
var import_constants = require("../../config/constants.js");
var import_shared = require("@testify/shared");
const REMINDER_ID = "reminder";
const REMINDER_LIMITS = {
  ...import_shared.REMINDER_RULES,
  maxActive: 25,
  /** How long a delivery may hold a reminder before another run may try it again. */
  leaseMs: 2 * import_constants.MINUTE_MS,
  /** A reminder this overdue that still cannot be sent is dropped, so one broken route cannot retry for ever. */
  giveUpAfterMs: import_constants.DAY_MS,
  /** How many reminders one run of the job delivers, so a backlog cannot hold the loop. */
  perRun: 25,
  /** Reminders per page of `/remind list`, which keeps a page well inside Discord's 40 components. */
  perPage: 6
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  REMINDER_ID,
  REMINDER_LIMITS
});
//# sourceMappingURL=reminders.constants.js.map