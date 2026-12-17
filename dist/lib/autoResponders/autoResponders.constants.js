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
var autoResponders_constants_exports = {};
__export(autoResponders_constants_exports, {
  AUTO_RESPONDER_COMMAND: () => AUTO_RESPONDER_COMMAND,
  AUTO_RESPONDER_PANEL_ID: () => AUTO_RESPONDER_PANEL_ID
});
module.exports = __toCommonJS(autoResponders_constants_exports);
const AUTO_RESPONDER_COMMAND = "auto-responder";
const AUTO_RESPONDER_PANEL_ID = "autoresponder";
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AUTO_RESPONDER_COMMAND,
  AUTO_RESPONDER_PANEL_ID
});
//# sourceMappingURL=autoResponders.constants.js.map