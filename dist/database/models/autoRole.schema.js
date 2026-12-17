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
var autoRole_schema_exports = {};
__export(autoRole_schema_exports, {
  AutoRole: () => AutoRole
});
module.exports = __toCommonJS(autoRole_schema_exports);
var import_mongoose = require("mongoose");
const autoRoleSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    roleIds: { type: [String], required: true, default: [] }
  },
  { timestamps: true }
);
const AutoRole = (0, import_mongoose.model)("autoRoles1742", autoRoleSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AutoRole
});
//# sourceMappingURL=autoRole.schema.js.map