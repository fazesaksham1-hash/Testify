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
var idea_schema_exports = {};
__export(idea_schema_exports, {
  Idea: () => Idea,
  IdeaSettingsConfig: () => IdeaSettingsConfig
});
module.exports = __toCommonJS(idea_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const ideaSettingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, required: true, default: false },
    channelId: { type: String, default: null },
    nextNumber: { type: Number, required: true, default: 0 },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const IdeaSettingsConfig = (0, import_mongoose.model)("ideasettings", ideaSettingsSchema);
const ideaSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    number: { type: Number, required: true },
    channelId: { type: String, required: true },
    messageId: { type: String, default: null },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    text: { type: String, required: true },
    status: { type: String, enum: import_shared.IDEA_STATUSES, required: true, default: "open" },
    reason: { type: String, default: "" },
    decidedBy: { type: String, default: null },
    decidedByName: { type: String, default: null },
    decidedAt: { type: Date, default: null },
    upVoters: { type: [String], required: true, default: [] },
    downVoters: { type: [String], required: true, default: [] }
  },
  { timestamps: true }
);
ideaSchema.index({ guildId: 1, number: 1 }, { unique: true });
ideaSchema.index({ guildId: 1, status: 1, createdAt: -1 });
const Idea = (0, import_mongoose.model)("ideas", ideaSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Idea,
  IdeaSettingsConfig
});
//# sourceMappingURL=idea.schema.js.map