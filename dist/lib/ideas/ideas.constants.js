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
var ideas_constants_exports = {};
__export(ideas_constants_exports, {
  IDEA_COMMAND: () => IDEA_COMMAND,
  IDEA_ID: () => IDEA_ID,
  IDEA_PAUSE_MS: () => IDEA_PAUSE_MS,
  IDEA_SETTINGS_ID: () => IDEA_SETTINGS_ID
});
module.exports = __toCommonJS(ideas_constants_exports);
var import_constants = require("../../config/constants.js");
const IDEA_ID = "idea";
const IDEA_SETTINGS_ID = "ideasettings";
const IDEA_COMMAND = "idea";
const IDEA_PAUSE_MS = import_constants.MINUTE_MS;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  IDEA_COMMAND,
  IDEA_ID,
  IDEA_PAUSE_MS,
  IDEA_SETTINGS_ID
});
//# sourceMappingURL=ideas.constants.js.map