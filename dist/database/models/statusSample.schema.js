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
var statusSample_schema_exports = {};
__export(statusSample_schema_exports, {
  StatusSamples: () => StatusSamples
});
module.exports = __toCommonJS(statusSample_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const statusSampleSchema = new import_mongoose.Schema({
  at: { type: Date, required: true },
  level: { type: String, enum: import_shared.STATUS_LEVELS, required: true },
  gatewayPingMs: { type: Number, default: null },
  databasePingMs: { type: Number, default: null },
  eventLoopP99Ms: { type: Number, default: null },
  expiresAt: { type: Date, required: true }
});
statusSampleSchema.index({ at: 1 });
statusSampleSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const StatusSamples = (0, import_mongoose.model)("statussample", statusSampleSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  StatusSamples
});
//# sourceMappingURL=statusSample.schema.js.map