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
var modmail_constants_exports = {};
__export(modmail_constants_exports, {
  MODMAIL_COMMAND: () => MODMAIL_COMMAND,
  MODMAIL_ID: () => MODMAIL_ID,
  MODMAIL_SETTINGS_ID: () => MODMAIL_SETTINGS_ID,
  REPORT_FORM_ID: () => REPORT_FORM_ID,
  REPORT_LIMITS: () => REPORT_LIMITS,
  REPORT_MENU: () => REPORT_MENU
});
module.exports = __toCommonJS(modmail_constants_exports);
const MODMAIL_ID = "modmail";
const MODMAIL_SETTINGS_ID = "modmailsettings";
const MODMAIL_COMMAND = "modmail";
const REPORT_FORM_ID = "report";
const REPORT_LIMITS = { perHour: 5, reasonLength: 500, quoteLength: 1e3, remembered: 1e4 };
const REPORT_MENU = { switchedBy: MODMAIL_COMMAND };
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MODMAIL_COMMAND,
  MODMAIL_ID,
  MODMAIL_SETTINGS_ID,
  REPORT_FORM_ID,
  REPORT_LIMITS,
  REPORT_MENU
});
//# sourceMappingURL=modmail.constants.js.map