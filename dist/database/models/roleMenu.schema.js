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
var roleMenu_schema_exports = {};
__export(roleMenu_schema_exports, {
  RoleMenu: () => RoleMenu
});
module.exports = __toCommonJS(roleMenu_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const roleMenuSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true },
    messageId: { type: String, default: null },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    roleIds: { type: [String], required: true, default: [] },
    mode: { type: String, enum: import_shared.ROLE_MENU_MODES, required: true, default: "many" },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const RoleMenu = (0, import_mongoose.model)("rolemenus", roleMenuSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  RoleMenu
});
//# sourceMappingURL=roleMenu.schema.js.map