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
var counting_schema_exports = {};
__export(counting_schema_exports, {
  Counting: () => Counting
});
module.exports = __toCommonJS(counting_schema_exports);
var import_mongoose = require("mongoose");
var import_constants = require("../../config/constants.js");
const countingSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    channelId: { type: String, required: true },
    count: { type: Number, required: true, default: 0 },
    maxCount: { type: Number, required: true, default: import_constants.COUNTING_DEFAULT_MAX },
    lastUserId: { type: String, default: null }
  },
  { timestamps: true }
);
const Counting = (0, import_mongoose.model)("countingSchema", countingSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Counting
});
//# sourceMappingURL=counting.schema.js.map