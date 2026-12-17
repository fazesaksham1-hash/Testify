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
var dashboardAccess_schema_exports = {};
__export(dashboardAccess_schema_exports, {
  DashboardAccess: () => DashboardAccess
});
module.exports = __toCommonJS(dashboardAccess_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const dashboardAccessSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    username: { type: String, required: true },
    areas: { type: [String], enum: import_shared.ACCESS_AREAS, required: true },
    addedBy: { type: String, required: true },
    addedByName: { type: String, required: true },
    lastSeenAt: { type: Date, default: null }
  },
  { timestamps: true }
);
dashboardAccessSchema.index({ guildId: 1, userId: 1 }, { unique: true });
dashboardAccessSchema.index({ userId: 1 });
const DashboardAccess = (0, import_mongoose.model)("dashboardaccess", dashboardAccessSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DashboardAccess
});
//# sourceMappingURL=dashboardAccess.schema.js.map