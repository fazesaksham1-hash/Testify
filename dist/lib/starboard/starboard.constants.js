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
var starboard_constants_exports = {};
__export(starboard_constants_exports, {
  STARBOARD_COMMAND: () => STARBOARD_COMMAND,
  STARBOARD_SETTINGS_ID: () => STARBOARD_SETTINGS_ID,
  VOTER_PAGE: () => VOTER_PAGE
});
module.exports = __toCommonJS(starboard_constants_exports);
const STARBOARD_SETTINGS_ID = "starboardsettings";
const STARBOARD_COMMAND = "starboard";
const VOTER_PAGE = 100;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  STARBOARD_COMMAND,
  STARBOARD_SETTINGS_ID,
  VOTER_PAGE
});
//# sourceMappingURL=starboard.constants.js.map