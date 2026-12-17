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
var botSettings_schema_exports = {};
__export(botSettings_schema_exports, {
  BotSettingsConfig: () => BotSettingsConfig
});
module.exports = __toCommonJS(botSettings_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const botSettingsSchema = new import_mongoose.Schema(
  {
    scope: { type: String, required: true, unique: true },
    musicSources: { type: String, enum: import_shared.MUSIC_SOURCE_CHOICES, required: true, default: "both" },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const BotSettingsConfig = (0, import_mongoose.model)("botsettings", botSettingsSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BotSettingsConfig
});
//# sourceMappingURL=botSettings.schema.js.map