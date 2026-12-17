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
var raid_schema_exports = {};
__export(raid_schema_exports, {
  RaidSettingsConfig: () => RaidSettingsConfig
});
module.exports = __toCommonJS(raid_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const raidSettingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, default: import_shared.DEFAULT_RAID.enabled },
    alertChannelId: { type: String, default: null },
    pingRoleId: { type: String, default: null },
    minAccountAgeMinutes: {
      type: Number,
      default: import_shared.DEFAULT_RAID.minAccountAgeMinutes,
      min: 0,
      max: import_shared.RAID_LIMITS.maxAccountAgeMinutes
    },
    // Declared so an update may unset it; strict mode drops an operator on a path the schema does not name.
    minAccountAgeDays: { type: Number },
    spikeJoins: { type: Number, default: import_shared.DEFAULT_RAID.spikeJoins },
    spikeMinutes: { type: Number, default: import_shared.DEFAULT_RAID.spikeMinutes },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const RaidSettingsConfig = (0, import_mongoose.model)("raidsettings", raidSettingsSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  RaidSettingsConfig
});
//# sourceMappingURL=raid.schema.js.map