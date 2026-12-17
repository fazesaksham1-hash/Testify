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
var logHistory_schema_exports = {};
__export(logHistory_schema_exports, {
  LogLines: () => LogLines,
  LogRuns: () => LogRuns
});
module.exports = __toCommonJS(logHistory_schema_exports);
var import_mongoose = require("mongoose");
const runSchema = new import_mongoose.Schema(
  {
    run: { type: String, required: true, unique: true },
    startedAt: { type: Date, required: true },
    endedAt: { type: Date, default: null },
    lastAt: { type: Date, default: null },
    version: { type: String, required: true }
  },
  { versionKey: false }
);
runSchema.index({ startedAt: -1 });
const lineSchema = new import_mongoose.Schema(
  {
    run: { type: String, required: true },
    seq: { type: Number, required: true },
    at: { type: Date, required: true },
    level: { type: String, required: true },
    rank: { type: Number, required: true },
    message: { type: String, default: "" },
    context: { type: String, default: "{}" }
  },
  { versionKey: false }
);
lineSchema.index({ run: 1, seq: -1 }, { unique: true });
lineSchema.index({ run: 1, rank: 1, seq: -1 });
const LogRuns = (0, import_mongoose.model)("logrun", runSchema);
const LogLines = (0, import_mongoose.model)("logline", lineSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LogLines,
  LogRuns
});
//# sourceMappingURL=logHistory.schema.js.map