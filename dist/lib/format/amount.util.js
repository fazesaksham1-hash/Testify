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
var amount_util_exports = {};
__export(amount_util_exports, {
  resolveAmount: () => resolveAmount
});
module.exports = __toCommonJS(amount_util_exports);
var import_strings = require("../../config/strings.js");
var import_errors = require("../../core/errors.js");
function resolveAmount(input, available) {
  const normalised = input.trim().toLowerCase().replace(/[,_]/g, "");
  if (normalised === "all" || normalised === "max") {
    if (available <= 0) throw new import_errors.UserFacingError("You have nothing to use here.");
    return available;
  }
  if (normalised === "half") {
    const half = Math.floor(available / 2);
    if (half <= 0) throw new import_errors.UserFacingError("You have nothing to use here.");
    return half;
  }
  const percentage = /^(\d{1,3})%$/.exec(normalised);
  if (percentage) {
    const share = Math.floor(available * Number.parseInt(percentage[1], 10) / 100);
    if (share <= 0) throw new import_errors.UserFacingError("That works out to nothing.");
    return share;
  }
  const parsed = Number.parseInt(normalised, 10);
  if (Number.isNaN(parsed) || parsed <= 0 || !Number.isFinite(parsed)) {
    throw new import_errors.UserFacingError(import_strings.strings.economy.amountPositive);
  }
  return parsed;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  resolveAmount
});
//# sourceMappingURL=amount.util.js.map