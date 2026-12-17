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
var insights_schema_exports = {};
__export(insights_schema_exports, {
  ChannelDays: () => ChannelDays,
  MemberDays: () => MemberDays,
  MemberMoves: () => MemberMoves,
  ServerDays: () => ServerDays
});
module.exports = __toCommonJS(insights_schema_exports);
var import_mongoose = require("mongoose");
const expiring = {
  guildId: { type: String, required: true },
  day: { type: String, required: true },
  expiresAt: { type: Date, required: true }
};
const serverDaySchema = new import_mongoose.Schema({
  ...expiring,
  messages: { type: Number, default: 0 },
  joins: { type: Number, default: 0 },
  leaves: { type: Number, default: 0 },
  hours: { type: Map, of: Number, default: void 0 }
});
serverDaySchema.index({ guildId: 1, day: 1 }, { unique: true });
serverDaySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const channelDaySchema = new import_mongoose.Schema({
  ...expiring,
  channelId: { type: String, required: true },
  messages: { type: Number, default: 0 }
});
channelDaySchema.index({ guildId: 1, day: 1, channelId: 1 }, { unique: true });
channelDaySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const memberDaySchema = new import_mongoose.Schema({
  ...expiring,
  userId: { type: String, required: true },
  messages: { type: Number, default: 0 }
});
memberDaySchema.index({ guildId: 1, day: 1, userId: 1 }, { unique: true });
memberDaySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const memberMoveSchema = new import_mongoose.Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  username: { type: String, required: true },
  kind: { type: String, required: true, enum: ["join", "leave"] },
  at: { type: Date, required: true },
  expiresAt: { type: Date, required: true }
});
memberMoveSchema.index({ guildId: 1, kind: 1, at: -1 });
memberMoveSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const ServerDays = (0, import_mongoose.model)("serverday", serverDaySchema);
const ChannelDays = (0, import_mongoose.model)("channelday", channelDaySchema);
const MemberDays = (0, import_mongoose.model)("memberday", memberDaySchema);
const MemberMoves = (0, import_mongoose.model)("membermove", memberMoveSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ChannelDays,
  MemberDays,
  MemberMoves,
  ServerDays
});
//# sourceMappingURL=insights.schema.js.map