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
var shopRole_schema_exports = {};
__export(shopRole_schema_exports, {
  ShopRoleEntry: () => ShopRoleEntry
});
module.exports = __toCommonJS(shopRole_schema_exports);
var import_mongoose = require("mongoose");
const shopRoleSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    roleId: { type: String, required: true },
    price: { type: Number, required: true, min: 1 },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
shopRoleSchema.index({ guildId: 1, roleId: 1 }, { unique: true });
const ShopRoleEntry = (0, import_mongoose.model)("shoproles", shopRoleSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ShopRoleEntry
});
//# sourceMappingURL=shopRole.schema.js.map