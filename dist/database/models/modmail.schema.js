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
var modmail_schema_exports = {};
__export(modmail_schema_exports, {
  MODMAIL_STATUSES: () => MODMAIL_STATUSES,
  ModmailSettingsConfig: () => ModmailSettingsConfig,
  ModmailThread: () => ModmailThread
});
module.exports = __toCommonJS(modmail_schema_exports);
var import_mongoose = require("mongoose");
const modmailSettingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, required: true, default: false },
    channelId: { type: String, default: null },
    pingRoleId: { type: String, default: null },
    anonymous: { type: Boolean, required: true, default: false },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const ModmailSettingsConfig = (0, import_mongoose.model)("modmailsettings", modmailSettingsSchema);
const MODMAIL_STATUSES = ["open", "closed"];
const modmailThreadSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    username: { type: String, required: true },
    threadId: { type: String, default: null },
    status: { type: String, enum: MODMAIL_STATUSES, required: true, default: "open" },
    waiting: { type: Boolean, required: true, default: true },
    lastMessageAt: { type: Date, required: true, default: () => /* @__PURE__ */ new Date() },
    closedAt: { type: Date, default: null },
    closedBy: { type: String, default: null },
    expiresAt: { type: Date, default: null }
  },
  { timestamps: true }
);
modmailThreadSchema.index({ userId: 1 }, { unique: true, partialFilterExpression: { status: "open" } });
modmailThreadSchema.index(
  { threadId: 1 },
  { unique: true, partialFilterExpression: { threadId: { $type: "string" } } }
);
modmailThreadSchema.index({ guildId: 1, status: 1, lastMessageAt: -1 });
modmailThreadSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const ModmailThread = (0, import_mongoose.model)("modmailthreads", modmailThreadSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MODMAIL_STATUSES,
  ModmailSettingsConfig,
  ModmailThread
});
//# sourceMappingURL=modmail.schema.js.map