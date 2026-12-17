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
var discord_constants_exports = {};
__export(discord_constants_exports, {
  PRIVATE_TIDY_MS: () => PRIVATE_TIDY_MS,
  TIDY_AFTER_MS: () => TIDY_AFTER_MS
});
module.exports = __toCommonJS(discord_constants_exports);
const TIDY_AFTER_MS = 8e3;
const PRIVATE_TIDY_MS = 2e4;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  PRIVATE_TIDY_MS,
  TIDY_AFTER_MS
});
//# sourceMappingURL=discord.constants.js.map