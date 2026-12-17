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
var levelling_constants_exports = {};
__export(levelling_constants_exports, {
  LEVEL_PANEL_ID: () => LEVEL_PANEL_ID,
  LEVEL_TABS: () => LEVEL_TABS
});
module.exports = __toCommonJS(levelling_constants_exports);
const LEVEL_PANEL_ID = "levelling";
const LEVEL_TABS = ["overview", "boosts", "rewards", "ignores"];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LEVEL_PANEL_ID,
  LEVEL_TABS
});
//# sourceMappingURL=levelling.constants.js.map