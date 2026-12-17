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
var casinoSettings_schema_exports = {};
__export(casinoSettings_schema_exports, {
  CasinoSettingsConfig: () => CasinoSettingsConfig
});
module.exports = __toCommonJS(casinoSettings_schema_exports);
var import_mongoose = require("mongoose");
const casinoSettingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, required: true, default: true },
    disabledGames: { type: [String], required: true, default: [] },
    minBet: { type: Number, required: true, default: 1, min: 1 },
    maxBet: { type: Number, default: null },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const CasinoSettingsConfig = (0, import_mongoose.model)("casinosettings", casinoSettingsSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CasinoSettingsConfig
});
//# sourceMappingURL=casinoSettings.schema.js.map