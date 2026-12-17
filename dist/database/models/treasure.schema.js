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
var treasure_schema_exports = {};
__export(treasure_schema_exports, {
  TreasureConfig: () => TreasureConfig
});
module.exports = __toCommonJS(treasure_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const treasureSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    isEnabled: { type: Boolean, required: true, default: true },
    minMessages: { type: Number, required: true, default: import_shared.TREASURE_DEFAULTS.minMessages },
    maxMessages: { type: Number, required: true, default: import_shared.TREASURE_DEFAULTS.maxMessages },
    minAmount: { type: Number, required: true, default: import_shared.TREASURE_DEFAULTS.minAmount },
    maxAmount: { type: Number, required: true, default: import_shared.TREASURE_DEFAULTS.maxAmount },
    cooldownMs: { type: Number, required: true, default: import_shared.TREASURE_DEFAULTS.cooldownMs },
    createdBy: { type: String, required: true },
    lastModifiedBy: { type: String, required: true }
  },
  { timestamps: true }
);
const TreasureConfig = (0, import_mongoose.model)("TreasureConfig", treasureSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TreasureConfig
});
//# sourceMappingURL=treasure.schema.js.map