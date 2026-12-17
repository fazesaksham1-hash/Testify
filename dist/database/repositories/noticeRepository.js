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
var noticeRepository_exports = {};
__export(noticeRepository_exports, {
  clearNoticeCache: () => clearNoticeCache,
  createNotice: () => createNotice,
  deleteNotice: () => deleteNotice,
  findNotice: () => findNotice,
  listNotices: () => listNotices,
  markNoticeHinted: () => markNoticeHinted,
  markNoticesSeen: () => markNoticesSeen,
  readerState: () => readerState,
  updateNotice: () => updateNotice
});
module.exports = __toCommonJS(noticeRepository_exports);
var import_mongoose = require("mongoose");
var import_constants = require("../../config/constants.js");
var import_notice = require("../models/notice.schema.js");
var import_readCache = require("../readCache.util.js");
var import_shared = require("@testify/shared");
const READER_KEEP_MS = import_shared.NOTICE_LIMITS.readerDays * import_constants.DAY_MS;
const cache = new import_readCache.ReadCache();
const EVERY_NOTICE = "all";
function toNotice(row) {
  return {
    id: row._id.toString(),
    title: row.title,
    body: row.body,
    tone: row.tone,
    publishedAt: row.publishedAt.toISOString(),
    endsAt: row.endsAt?.toISOString() ?? null,
    updatedAt: row.updatedAt.toISOString()
  };
}
function notEnded() {
  return { $or: [{ endsAt: null }, { endsAt: { $gt: /* @__PURE__ */ new Date() } }] };
}
async function listNotices() {
  return cache.read(EVERY_NOTICE, async () => {
    const rows = await import_notice.BotNotice.find(notEnded()).sort({ publishedAt: -1, _id: -1 }).limit(import_shared.NOTICE_LIMITS.maxActive).lean().exec();
    return rows.map(toNotice);
  });
}
async function findNotice(id) {
  if (!(0, import_mongoose.isValidObjectId)(id)) return null;
  const row = await import_notice.BotNotice.findById(id).lean().exec();
  return row === null ? null : toNotice(row);
}
async function createNotice(input, authorId) {
  try {
    if (await import_notice.BotNotice.countDocuments(notEnded()).exec() >= import_shared.NOTICE_LIMITS.maxActive) return null;
    const { startsAt, endsAt, ...words } = input;
    const row = await import_notice.BotNotice.create({
      ...words,
      authorId,
      publishedAt: startsAt === void 0 ? /* @__PURE__ */ new Date() : new Date(startsAt),
      endsAt: endsAt === void 0 || endsAt === null ? null : new Date(endsAt)
    });
    return toNotice(row.toObject());
  } finally {
    cache.forget(EVERY_NOTICE);
  }
}
async function updateNotice(id, change) {
  if (!(0, import_mongoose.isValidObjectId)(id)) return null;
  const { notifyAgain, startsAt, endsAt, ...fields } = change;
  const set = Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== void 0)
  );
  if (startsAt !== void 0) set.publishedAt = new Date(startsAt);
  if (endsAt !== void 0) set.endsAt = endsAt === null ? null : new Date(endsAt);
  if (notifyAgain === true) set.publishedAt = /* @__PURE__ */ new Date();
  try {
    const row = await import_notice.BotNotice.findByIdAndUpdate(id, { $set: set }, { returnDocument: "after" }).lean().exec();
    return row === null ? null : toNotice(row);
  } finally {
    cache.forget(EVERY_NOTICE);
  }
}
async function deleteNotice(id) {
  if (!(0, import_mongoose.isValidObjectId)(id)) return false;
  try {
    return (await import_notice.BotNotice.deleteOne({ _id: id }).exec()).deletedCount > 0;
  } finally {
    cache.forget(EVERY_NOTICE);
  }
}
async function readerState(userId) {
  const row = await import_notice.NoticeReader.findOne({ userId }).lean().exec();
  return { seenAt: row?.seenAt ?? null, hintedAt: row?.hintedAt ?? null };
}
async function markNoticesSeen(userId, at = /* @__PURE__ */ new Date()) {
  await import_notice.NoticeReader.updateOne(
    { userId },
    { $max: { seenAt: at, hintedAt: at, expiresAt: new Date(at.getTime() + READER_KEEP_MS) } },
    { upsert: true }
  ).exec();
}
async function markNoticeHinted(userId, at) {
  await import_notice.NoticeReader.updateOne(
    { userId },
    { $max: { hintedAt: at, expiresAt: new Date(Date.now() + READER_KEEP_MS) } },
    { upsert: true }
  ).exec();
}
function clearNoticeCache() {
  cache.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearNoticeCache,
  createNotice,
  deleteNotice,
  findNotice,
  listNotices,
  markNoticeHinted,
  markNoticesSeen,
  readerState,
  updateNotice
});
//# sourceMappingURL=noticeRepository.js.map