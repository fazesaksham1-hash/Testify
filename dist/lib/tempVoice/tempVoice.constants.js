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
var tempVoice_constants_exports = {};
__export(tempVoice_constants_exports, {
  MAKE_PAUSE_MS: () => MAKE_PAUSE_MS,
  SWEEP_BATCH: () => SWEEP_BATCH,
  TEMP_VOICE_COMMAND: () => TEMP_VOICE_COMMAND,
  TEMP_VOICE_SETTINGS_ID: () => TEMP_VOICE_SETTINGS_ID
});
module.exports = __toCommonJS(tempVoice_constants_exports);
var import_constants = require("../../config/constants.js");
const TEMP_VOICE_SETTINGS_ID = "tempvoicesettings";
const TEMP_VOICE_COMMAND = "temp-voice";
const MAKE_PAUSE_MS = 10 * import_constants.SECOND_MS;
const SWEEP_BATCH = 500;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MAKE_PAUSE_MS,
  SWEEP_BATCH,
  TEMP_VOICE_COMMAND,
  TEMP_VOICE_SETTINGS_ID
});
//# sourceMappingURL=tempVoice.constants.js.map