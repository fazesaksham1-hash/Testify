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
var colours_util_exports = {};
__export(colours_util_exports, {
  COLOUR_CHOICES: () => COLOUR_CHOICES,
  resolveColour: () => resolveColour
});
module.exports = __toCommonJS(colours_util_exports);
var import_shared = require("@testify/shared");
const COLOUR_CHOICES = import_shared.EMBED_COLOURS.map((colour) => ({ name: colour.name, value: colour.value }));
const HEX = /^#[0-9a-f]{6}$/i;
function resolveColour(input, fallback = "#7289da") {
  if (input !== null && HEX.test(input)) return input.toLowerCase();
  return fallback;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  COLOUR_CHOICES,
  resolveColour
});
//# sourceMappingURL=colours.util.js.map