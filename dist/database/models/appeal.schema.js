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
var appeal_schema_exports = {};
__export(appeal_schema_exports, {
  Appeal: () => Appeal,
  AppealSettingsConfig: () => AppealSettingsConfig
});
module.exports = __toCommonJS(appeal_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const appealSettingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, required: true, default: false },
    channelId: { type: String, default: null },
    cooldownDays: { type: Number, required: true, default: import_shared.APPEAL_LIMITS.defaultCooldownDays },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const AppealSettingsConfig = (0, import_mongoose.model)("appealsettings", appealSettingsSchema);
const appealSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    username: { type: String, required: true },
    text: { type: String, required: true },
    status: { type: String, enum: import_shared.APPEAL_STATUSES, required: true, default: "open" },
    reason: { type: String, default: "" },
    decidedBy: { type: String, default: null },
    decidedByName: { type: String, default: null },
    decidedAt: { type: Date, default: null },
    channelId: { type: String, default: null },
    messageId: { type: String, default: null },
    expiresAt: { type: Date, default: null }
  },
  { timestamps: true }
);
appealSchema.index({ guildId: 1, userId: 1 }, { unique: true, partialFilterExpression: { status: "open" } });
appealSchema.index({ guildId: 1, status: 1, createdAt: -1 });
appealSchema.index({ userId: 1, createdAt: -1 });
appealSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const Appeal = (0, import_mongoose.model)("appeals", appealSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Appeal,
  AppealSettingsConfig
});
//# sourceMappingURL=appeal.schema.js.map