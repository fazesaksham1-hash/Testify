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
var goodbye_schema_exports = {};
__export(goodbye_schema_exports, {
  GoodbyeSettingsConfig: () => GoodbyeSettingsConfig
});
module.exports = __toCommonJS(goodbye_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const goodbyeSettingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, required: true, default: false },
    channelId: { type: String, default: null },
    message: { type: String, required: true, default: import_shared.DEFAULT_GOODBYE_MESSAGE },
    style: { type: String, enum: import_shared.GOODBYE_STYLES, required: true, default: "text" },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const GoodbyeSettingsConfig = (0, import_mongoose.model)("goodbyesettings", goodbyeSettingsSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GoodbyeSettingsConfig
});
//# sourceMappingURL=goodbye.schema.js.map