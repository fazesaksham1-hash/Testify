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
var button_exports = {};
__export(button_exports, {
  customId: () => customId,
  defineButton: () => defineButton,
  parseCustomId: () => parseCustomId
});
module.exports = __toCommonJS(button_exports);
var import_constants = require("../config/constants.js");
function defineButton(button) {
  return button;
}
const SEPARATOR = ":";
function customId(id, action, ...args) {
  const parts = [id, action, ...args.map(String)];
  for (const part of parts) {
    if (part.includes(SEPARATOR)) throw new Error(`A custom ID part cannot contain "${SEPARATOR}": ${part}`);
  }
  const built = parts.join(SEPARATOR);
  if (built.length > import_constants.LIMITS.customIdLength) {
    throw new Error(`Custom ID is too long (${String(built.length)}/${String(import_constants.LIMITS.customIdLength)}): ${built}`);
  }
  return built;
}
function parseCustomId(raw) {
  const [id = "", action = "", ...args] = raw.split(SEPARATOR);
  return { id, action, args };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  customId,
  defineButton,
  parseCustomId
});
//# sourceMappingURL=button.js.map