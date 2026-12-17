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
var afk_schema_exports = {};
__export(afk_schema_exports, {
  AfkStatus: () => AfkStatus
});
module.exports = __toCommonJS(afk_schema_exports);
var import_mongoose = require("mongoose");
var import_constants = require("../../config/constants.js");
const afkSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    note: { type: String, default: "" }
  },
  { timestamps: true }
);
afkSchema.index({ guildId: 1, userId: 1 }, { unique: true });
afkSchema.index({ updatedAt: 1 }, { expireAfterSeconds: import_constants.AFK.keepDays * 24 * 60 * 60 });
const AfkStatus = (0, import_mongoose.model)("afk", afkSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AfkStatus
});
//# sourceMappingURL=afk.schema.js.map