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
var moderation_schema_exports = {};
__export(moderation_schema_exports, {
  Blacklist: () => Blacklist,
  DmLog: () => DmLog,
  Softban: () => Softban,
  WarnLadderConfig: () => WarnLadderConfig,
  Warnings: () => Warnings
});
module.exports = __toCommonJS(moderation_schema_exports);
var import_mongoose = require("mongoose");
const blacklistSchema = new import_mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    reason: { type: String, required: true, default: "No reason provided" }
  },
  { timestamps: true }
);
const Blacklist = (0, import_mongoose.model)("blacklist", blacklistSchema);
const warnEditSchema = new import_mongoose.Schema(
  {
    editedById: { type: String, required: true },
    editedByTag: { type: String, required: true },
    oldReason: { type: String, required: true },
    newReason: { type: String, required: true },
    editedAt: { type: Date, required: true, default: Date.now }
  },
  { _id: false }
);
const warnEntrySchema = new import_mongoose.Schema(
  {
    warnId: { type: String, required: true },
    executorId: { type: String, required: true },
    executorTag: { type: String, required: true },
    reason: { type: String, required: true, default: "No reason provided" },
    timestamp: { type: Date, required: true, default: Date.now },
    edits: { type: [warnEditSchema], required: true, default: [] },
    step: { type: String, default: null },
    stepProblem: { type: String, default: null },
    caseNumber: { type: Number, default: null }
  },
  { _id: false }
);
const warnRecordSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    userTag: { type: String, required: true },
    warnings: { type: [warnEntrySchema], required: true, default: [] }
  },
  { timestamps: true }
);
warnRecordSchema.index({ guildId: 1, userId: 1 }, { unique: true });
const Warnings = (0, import_mongoose.model)("warnTutorial", warnRecordSchema);
const warnLadderSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    steps: {
      type: [new import_mongoose.Schema({ action: { type: String, required: true }, minutes: { type: Number } }, { _id: false })],
      required: true,
      default: []
    },
    expireAfterDays: { type: Number, default: null },
    lastModifiedBy: { type: String, required: true }
  },
  { timestamps: true }
);
const WarnLadderConfig = (0, import_mongoose.model)("warnpunishments", warnLadderSchema);
const softbanSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    moderatorId: { type: String, required: true },
    reason: { type: String, required: true, default: "No reason provided" },
    expiresAt: { type: Date, required: true },
    isActive: { type: Boolean, required: true, default: true },
    deleteMessageSeconds: { type: Number, required: true, default: 0 }
  },
  { timestamps: true }
);
softbanSchema.index({ guildId: 1, userId: 1, isActive: 1 });
softbanSchema.index({ isActive: 1, expiresAt: 1 });
const Softban = (0, import_mongoose.model)("SoftbanEntry", softbanSchema);
const dmLogSchema = new import_mongoose.Schema(
  {
    messageId: { type: String, required: true, unique: true },
    authorId: { type: String, required: true },
    content: { type: String, required: true, default: "" },
    hasAttachments: { type: Boolean, required: true, default: false },
    attachmentUrls: { type: [String], required: true, default: [] }
  },
  { timestamps: true }
);
dmLogSchema.index({ authorId: 1, createdAt: -1 });
const DmLog = (0, import_mongoose.model)("DmLogger", dmLogSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Blacklist,
  DmLog,
  Softban,
  WarnLadderConfig,
  Warnings
});
//# sourceMappingURL=moderation.schema.js.map