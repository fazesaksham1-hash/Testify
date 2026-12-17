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
var tuning_schema_exports = {};
__export(tuning_schema_exports, {
  TuningConfig: () => TuningConfig
});
module.exports = __toCommonJS(tuning_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const tuningSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    payRate: { type: Number, default: import_shared.DEFAULT_TUNING.payRate },
    startingWallet: { type: Number, default: import_shared.DEFAULT_TUNING.startingWallet },
    robbing: { type: Boolean, default: import_shared.DEFAULT_TUNING.robbing },
    xpRate: { type: Number, default: import_shared.DEFAULT_TUNING.xpRate },
    xpCooldownSeconds: { type: Number, default: import_shared.DEFAULT_TUNING.xpCooldownSeconds },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const TuningConfig = (0, import_mongoose.model)("servertuning", tuningSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TuningConfig
});
//# sourceMappingURL=tuning.schema.js.map