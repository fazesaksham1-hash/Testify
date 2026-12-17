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
var dashboardSession_schema_exports = {};
__export(dashboardSession_schema_exports, {
  DashboardSessions: () => DashboardSessions
});
module.exports = __toCommonJS(dashboardSession_schema_exports);
var import_mongoose = require("mongoose");
const sessionSchema = new import_mongoose.Schema(
  {
    _id: { type: String, required: true },
    userId: { type: String, required: true },
    username: { type: String, required: true },
    avatar: { type: String, default: null },
    isOwner: { type: Boolean, required: true, default: false },
    csrfSecret: { type: String, required: true },
    accessToken: { type: String, required: true },
    refreshToken: { type: String, required: true },
    tokenExpiresAt: { type: Date, required: true },
    lastSeenAt: { type: Date, required: true, default: Date.now },
    expiresAt: { type: Date, required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false }, _id: false }
);
sessionSchema.index({ userId: 1 });
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const DashboardSessions = (0, import_mongoose.model)("dashboardsession", sessionSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DashboardSessions
});
//# sourceMappingURL=dashboardSession.schema.js.map