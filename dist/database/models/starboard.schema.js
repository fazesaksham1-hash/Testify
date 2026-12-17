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
var starboard_schema_exports = {};
__export(starboard_schema_exports, {
  StarPost: () => StarPost,
  StarboardSettingsConfig: () => StarboardSettingsConfig
});
module.exports = __toCommonJS(starboard_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const starboardSettingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, required: true, default: false },
    channelId: { type: String, default: null },
    threshold: { type: Number, required: true, default: import_shared.STARBOARD_LIMITS.defaultThreshold },
    selfStar: { type: Boolean, required: true, default: false },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const StarboardSettingsConfig = (0, import_mongoose.model)("starboardsettings", starboardSettingsSchema);
const starPostSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    messageId: { type: String, required: true },
    channelId: { type: String, required: true },
    authorId: { type: String, required: true },
    boardChannelId: { type: String, default: null },
    boardMessageId: { type: String, default: null },
    stars: { type: Number, required: true, default: 0 },
    removed: { type: Boolean, required: true, default: false }
  },
  { timestamps: true }
);
starPostSchema.index({ guildId: 1, messageId: 1 }, { unique: true });
starPostSchema.index({ guildId: 1, boardMessageId: 1 });
const StarPost = (0, import_mongoose.model)("starposts", starPostSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  StarPost,
  StarboardSettingsConfig
});
//# sourceMappingURL=starboard.schema.js.map