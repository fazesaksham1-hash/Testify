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
var notice_schema_exports = {};
__export(notice_schema_exports, {
  BotNotice: () => BotNotice,
  NoticeReader: () => NoticeReader
});
module.exports = __toCommonJS(notice_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const noticeSchema = new import_mongoose.Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    tone: { type: String, enum: import_shared.NOTICE_TONES, required: true, default: "info" },
    publishedAt: { type: Date, required: true },
    endsAt: { type: Date, default: null },
    authorId: { type: String, required: true }
  },
  { timestamps: true }
);
noticeSchema.index({ publishedAt: -1 });
noticeSchema.index({ endsAt: 1 }, { expireAfterSeconds: 0 });
const BotNotice = (0, import_mongoose.model)("botnotices", noticeSchema);
const noticeReaderSchema = new import_mongoose.Schema({
  userId: { type: String, required: true },
  seenAt: { type: Date, default: null },
  hintedAt: { type: Date, default: null },
  expiresAt: { type: Date, required: true }
});
noticeReaderSchema.index({ userId: 1 }, { unique: true });
noticeReaderSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const NoticeReader = (0, import_mongoose.model)("noticereaders", noticeReaderSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BotNotice,
  NoticeReader
});
//# sourceMappingURL=notice.schema.js.map