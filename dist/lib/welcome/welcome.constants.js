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
var welcome_constants_exports = {};
__export(welcome_constants_exports, {
  GOODBYE_PANEL_ID: () => GOODBYE_PANEL_ID,
  WELCOME_PANEL_ID: () => WELCOME_PANEL_ID
});
module.exports = __toCommonJS(welcome_constants_exports);
const WELCOME_PANEL_ID = "welcome";
const GOODBYE_PANEL_ID = "goodbye";
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GOODBYE_PANEL_ID,
  WELCOME_PANEL_ID
});
//# sourceMappingURL=welcome.constants.js.map