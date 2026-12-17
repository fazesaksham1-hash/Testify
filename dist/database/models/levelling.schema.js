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
var levelling_schema_exports = {};
__export(levelling_schema_exports, {
  LevelConfig: () => LevelConfig,
  UserLevel: () => UserLevel
});
module.exports = __toCommonJS(levelling_schema_exports);
var import_mongoose = require("mongoose");
const userLevelSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    xp: { type: Number, required: true, default: 0 },
    level: { type: Number, required: true, default: 0 },
    lastMessageAt: { type: Date, default: null }
  },
  { timestamps: true }
);
userLevelSchema.index({ guildId: 1, userId: 1 }, { unique: true });
userLevelSchema.index({ guildId: 1, level: -1, xp: -1, _id: 1 });
const UserLevel = (0, import_mongoose.model)("UserLevel", userLevelSchema);
const xpBoostSchema = new import_mongoose.Schema(
  {
    roleId: { type: String, required: true },
    multiplier: { type: Number, required: true, default: 2 }
  },
  { _id: false }
);
const levelRewardSchema = new import_mongoose.Schema(
  {
    level: { type: Number, required: true },
    roleId: { type: String, required: true }
  },
  { _id: false }
);
const levelSettingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    isDisabled: { type: Boolean, required: true, default: false },
    roleId: { type: String, default: null },
    multiplier: { type: Number, required: true, default: 1 },
    boosts: { type: [xpBoostSchema], required: true, default: [] },
    rewards: { type: [levelRewardSchema], required: true, default: [] },
    stackRewards: { type: Boolean, required: true, default: true },
    levelUpChannelId: { type: String, default: null },
    announce: { type: Boolean, required: true, default: true },
    ignoredChannelIds: { type: [String], required: true, default: [] },
    ignoredRoleIds: { type: [String], required: true, default: [] }
  },
  { timestamps: true }
);
const LevelConfig = (0, import_mongoose.model)("levelsetup", levelSettingsSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LevelConfig,
  UserLevel
});
//# sourceMappingURL=levelling.schema.js.map