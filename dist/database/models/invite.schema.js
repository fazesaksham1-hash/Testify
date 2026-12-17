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
var invite_schema_exports = {};
__export(invite_schema_exports, {
  InviteJoin: () => InviteJoin,
  InviteSettingsConfig: () => InviteSettingsConfig
});
module.exports = __toCommonJS(invite_schema_exports);
var import_mongoose = require("mongoose");
const inviteSettingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, required: true, default: false },
    logChannelId: { type: String, default: null },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const InviteSettingsConfig = (0, import_mongoose.model)("invitesettings", inviteSettingsSchema);
const inviteJoinSchema = new import_mongoose.Schema({
  guildId: { type: String, required: true },
  memberId: { type: String, required: true },
  memberName: { type: String, required: true },
  inviterId: { type: String, default: null },
  inviterName: { type: String, default: null },
  code: { type: String, default: null },
  vanity: { type: Boolean, required: true, default: false },
  joinedAt: { type: Date, required: true },
  leftAt: { type: Date, default: null },
  expiresAt: { type: Date, required: true }
});
inviteJoinSchema.index({ guildId: 1, joinedAt: -1 });
inviteJoinSchema.index({ guildId: 1, inviterId: 1 });
inviteJoinSchema.index({ guildId: 1, memberId: 1, joinedAt: -1 });
inviteJoinSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const InviteJoin = (0, import_mongoose.model)("invitejoins", inviteJoinSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  InviteJoin,
  InviteSettingsConfig
});
//# sourceMappingURL=invite.schema.js.map