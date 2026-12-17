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
var antiLink_schema_exports = {};
__export(antiLink_schema_exports, {
  AntiLink: () => AntiLink
});
module.exports = __toCommonJS(antiLink_schema_exports);
var import_mongoose = require("mongoose");
const antiLinkSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    bypassPermission: { type: String, required: true, default: "ManageMessages" }
  },
  { timestamps: true }
);
const AntiLink = (0, import_mongoose.model)("links", antiLinkSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AntiLink
});
//# sourceMappingURL=antiLink.schema.js.map