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
var tempVoice_schema_exports = {};
__export(tempVoice_schema_exports, {
  TempChannel: () => TempChannel,
  TempVoiceSettingsConfig: () => TempVoiceSettingsConfig
});
module.exports = __toCommonJS(tempVoice_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const tempVoiceSettingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, required: true, default: false },
    lobbyChannelId: { type: String, default: null },
    categoryId: { type: String, default: null },
    nameTemplate: { type: String, required: true, default: import_shared.TEMP_VOICE_LIMITS.defaultTemplate },
    userLimit: { type: Number, required: true, default: 0 },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const TempVoiceSettingsConfig = (0, import_mongoose.model)("tempvoicesettings", tempVoiceSettingsSchema);
const tempChannelSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    channelId: { type: String, required: true, unique: true },
    ownerId: { type: String, required: true }
  },
  { timestamps: true }
);
tempChannelSchema.index({ guildId: 1, ownerId: 1 });
const TempChannel = (0, import_mongoose.model)("tempvoicechannels", tempChannelSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TempChannel,
  TempVoiceSettingsConfig
});
//# sourceMappingURL=tempVoice.schema.js.map