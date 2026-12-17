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
var modCase_schema_exports = {};
__export(modCase_schema_exports, {
  ModCaseCounter: () => ModCaseCounter,
  ModCaseEntry: () => ModCaseEntry,
  ModCaseSettings: () => ModCaseSettings
});
module.exports = __toCommonJS(modCase_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const caseSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    number: { type: Number, required: true },
    action: { type: String, enum: import_shared.CASE_ACTIONS, required: true },
    userId: { type: String, required: true },
    username: { type: String, required: true },
    moderatorId: { type: String, required: true },
    moderatorName: { type: String, required: true },
    reason: { type: String, required: true },
    durationMs: { type: Number, default: null }
  },
  { timestamps: true }
);
caseSchema.index({ guildId: 1, number: 1 }, { unique: true });
caseSchema.index({ guildId: 1, userId: 1 });
caseSchema.index({ guildId: 1, createdAt: -1 });
const counterSchema = new import_mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  last: { type: Number, default: 0 }
});
const settingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    logChannelId: { type: String, default: null },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const ModCaseEntry = (0, import_mongoose.model)("modcases", caseSchema);
const ModCaseCounter = (0, import_mongoose.model)("modcasecounters", counterSchema);
const ModCaseSettings = (0, import_mongoose.model)("modcasesettings", settingsSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ModCaseCounter,
  ModCaseEntry,
  ModCaseSettings
});
//# sourceMappingURL=modCase.schema.js.map