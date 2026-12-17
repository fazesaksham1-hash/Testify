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
var notices_constants_exports = {};
__export(notices_constants_exports, {
  NOTICE_COMMAND: () => NOTICE_COMMAND,
  NOTICE_PANEL_ID: () => NOTICE_PANEL_ID
});
module.exports = __toCommonJS(notices_constants_exports);
const NOTICE_PANEL_ID = "notices";
const NOTICE_COMMAND = "bot-notifications";
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  NOTICE_COMMAND,
  NOTICE_PANEL_ID
});
//# sourceMappingURL=notices.constants.js.map