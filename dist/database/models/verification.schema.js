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
var verification_schema_exports = {};
__export(verification_schema_exports, {
  PendingVerify: () => PendingVerify,
  VerifyConfig: () => VerifyConfig
});
module.exports = __toCommonJS(verification_schema_exports);
var import_mongoose = require("mongoose");
const verifySchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    channelId: { type: String, required: true },
    roleId: { type: String, required: true },
    messageId: { type: String, default: null },
    message: { type: String, default: null },
    verifiedIds: { type: [String], required: true, default: [] }
  },
  { timestamps: true }
);
const VerifyConfig = (0, import_mongoose.model)("verify", verifySchema);
const pendingSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    code: { type: String, required: true }
  },
  { timestamps: true }
);
pendingSchema.index({ guildId: 1, userId: 1 }, { unique: true });
pendingSchema.index({ createdAt: 1 }, { expireAfterSeconds: 900 });
const PendingVerify = (0, import_mongoose.model)("verifyusers", pendingSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  PendingVerify,
  VerifyConfig
});
//# sourceMappingURL=verification.schema.js.map