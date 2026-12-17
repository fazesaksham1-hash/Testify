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
var analyticsOptOut_schema_exports = {};
__export(analyticsOptOut_schema_exports, {
  AnalyticsOptOut: () => AnalyticsOptOut
});
module.exports = __toCommonJS(analyticsOptOut_schema_exports);
var import_mongoose = require("mongoose");
const analyticsOptOutSchema = new import_mongoose.Schema({
  userId: { type: String, required: true },
  at: { type: Date, required: true }
});
analyticsOptOutSchema.index({ userId: 1 }, { unique: true });
const AnalyticsOptOut = (0, import_mongoose.model)("analyticsoptouts", analyticsOptOutSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AnalyticsOptOut
});
//# sourceMappingURL=analyticsOptOut.schema.js.map