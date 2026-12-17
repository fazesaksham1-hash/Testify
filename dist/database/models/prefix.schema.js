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
var prefix_schema_exports = {};
__export(prefix_schema_exports, {
  GuildPrefix: () => GuildPrefix
});
module.exports = __toCommonJS(prefix_schema_exports);
var import_mongoose = require("mongoose");
const prefixSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    prefix: { type: String },
    isEnabled: { type: Boolean, required: true, default: true }
  },
  { timestamps: true }
);
const GuildPrefix = (0, import_mongoose.model)("prefix", prefixSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GuildPrefix
});
//# sourceMappingURL=prefix.schema.js.map