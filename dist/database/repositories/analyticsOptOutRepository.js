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
var analyticsOptOutRepository_exports = {};
__export(analyticsOptOutRepository_exports, {
  isOptedOut: () => isOptedOut,
  readOptOuts: () => readOptOuts,
  saveOptOut: () => saveOptOut
});
module.exports = __toCommonJS(analyticsOptOutRepository_exports);
var import_analyticsOptOut = require("../models/analyticsOptOut.schema.js");
async function readOptOuts() {
  const rows = await import_analyticsOptOut.AnalyticsOptOut.find({}, { userId: 1 }).lean().exec();
  return rows.map((row) => row.userId);
}
async function isOptedOut(userId) {
  return await import_analyticsOptOut.AnalyticsOptOut.exists({ userId }).exec() !== null;
}
async function saveOptOut(userId, optedOut, at = /* @__PURE__ */ new Date()) {
  if (optedOut) {
    await import_analyticsOptOut.AnalyticsOptOut.updateOne({ userId }, { $setOnInsert: { userId, at } }, { upsert: true }).exec();
    return;
  }
  await import_analyticsOptOut.AnalyticsOptOut.deleteOne({ userId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  isOptedOut,
  readOptOuts,
  saveOptOut
});
//# sourceMappingURL=analyticsOptOutRepository.js.map