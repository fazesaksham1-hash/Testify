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
var noticeActions_util_exports = {};
__export(noticeActions_util_exports, {
  allNotices: () => allNotices,
  changeNotice: () => changeNotice,
  clearNoticeHints: () => clearNoticeHints,
  forgetNoticeHint: () => forgetNoticeHint,
  mentionNewNotices: () => mentionNewNotices,
  mentionNoticesAfterCommand: () => mentionNoticesAfterCommand,
  postNotice: () => postNotice,
  readNotice: () => readNotice,
  readNoticeFeed: () => readNoticeFeed,
  removeNotice: () => removeNotice
});
module.exports = __toCommonJS(noticeActions_util_exports);
var import_errors = require("../../core/errors.js");
var import_noticeRepository = require("../../database/repositories/noticeRepository.js");
var import_problemText = require("../format/problemText.util.js");
var import_shared = require("@testify/shared");
function parsed(result) {
  if (result.success) return result.data;
  throw new import_errors.UserFacingError(
    `That notification cannot be saved: ${result.error.issues[0]?.message ?? "it is not valid"}.`
  );
}
function refuseTiming(timing, now) {
  const blocked = (0, import_shared.noticeTimingBlocked)(timing, now);
  if (blocked !== null) throw new import_errors.UserFacingError((0, import_problemText.problemText)(blocked));
}
const dateOf = (iso) => iso === null || iso === void 0 ? null : new Date(iso);
async function postNotice(input, authorId, now = /* @__PURE__ */ new Date()) {
  const valid = parsed(import_shared.noticeInput.safeParse(input));
  refuseTiming(
    {
      startsAt: dateOf(valid.startsAt) ?? now,
      endsAt: dateOf(valid.endsAt),
      rescheduled: valid.startsAt !== void 0
    },
    now
  );
  const notice = await (0, import_noticeRepository.createNotice)(valid, authorId);
  if (notice === null) {
    throw new import_errors.UserFacingError(
      `There are already ${String(import_shared.NOTICE_LIMITS.maxActive)} notifications up. Remove one before posting another.`
    );
  }
  return notice;
}
async function changeNotice(id, patch, now = /* @__PURE__ */ new Date()) {
  const valid = parsed(import_shared.noticePatch.safeParse(patch));
  if (valid.startsAt !== void 0 || valid.endsAt !== void 0) {
    const current = await readNotice(id);
    if (valid.startsAt !== void 0 && !(0, import_shared.isScheduled)(current, now)) {
      throw new import_errors.UserFacingError("It is already up, so when it goes up cannot be moved. Remove it and post it again.");
    }
    refuseTiming(
      {
        startsAt: valid.notifyAgain === true ? now : dateOf(valid.startsAt) ?? new Date(current.publishedAt),
        endsAt: valid.endsAt === void 0 ? dateOf(current.endsAt) : dateOf(valid.endsAt),
        rescheduled: valid.startsAt !== void 0 && valid.notifyAgain !== true
      },
      now
    );
  }
  const notice = await (0, import_noticeRepository.updateNotice)(id, valid);
  if (notice === null) throw new import_errors.UserFacingError("That notification has already been removed.");
  return notice;
}
async function removeNotice(id) {
  if (!await (0, import_noticeRepository.deleteNotice)(id)) throw new import_errors.UserFacingError("That notification has already been removed.");
}
async function allNotices(now = /* @__PURE__ */ new Date()) {
  return (await (0, import_noticeRepository.listNotices)()).filter((notice) => notice.endsAt === null || Date.parse(notice.endsAt) > now.getTime());
}
async function readNotice(id) {
  const notice = await (0, import_noticeRepository.findNotice)(id);
  if (notice === null) throw new import_errors.UserFacingError("That notification has already been removed.");
  return notice;
}
async function readNoticeFeed(userId, options = {}) {
  const [all, reader] = await Promise.all([(0, import_noticeRepository.listNotices)(), (0, import_noticeRepository.readerState)(userId)]);
  const notices = (0, import_shared.liveNotices)(all, /* @__PURE__ */ new Date());
  if (options.markRead === true) {
    if (notices.length > 0) await (0, import_noticeRepository.markNoticesSeen)(userId);
    return { notices, unread: 0 };
  }
  return { notices, unread: (0, import_shared.unreadNotices)(notices, reader.seenAt?.toISOString() ?? null) };
}
const told = /* @__PURE__ */ new Map();
const TOLD_MAX = 1e4;
async function mentionNewNotices(userId, tell) {
  const notices = (0, import_shared.liveNotices)(await (0, import_noticeRepository.listNotices)(), /* @__PURE__ */ new Date());
  const newest = notices[0];
  if (newest === void 0) return;
  const latest = Date.parse(newest.publishedAt);
  if ((told.get(userId) ?? 0) >= latest) return;
  if (told.size >= TOLD_MAX) told.clear();
  told.set(userId, latest);
  try {
    const { seenAt, hintedAt } = await (0, import_noticeRepository.readerState)(userId);
    if (Math.max(seenAt?.getTime() ?? 0, hintedAt?.getTime() ?? 0) >= latest) return;
    const unread = (0, import_shared.unreadNotices)(notices, seenAt?.toISOString() ?? null);
    if (unread === 0) return;
    await tell(unread);
  } catch (error) {
    told.delete(userId);
    throw error;
  }
  await (0, import_noticeRepository.markNoticeHinted)(userId, new Date(latest));
}
function mentionNoticesAfterCommand(userId, logger, tell) {
  void mentionNewNotices(userId, tell).catch((error) => {
    logger.debug({ err: (0, import_errors.toError)(error), userId }, "[NOTICES] Could not mention new notifications after a command.");
  });
}
function forgetNoticeHint(userId) {
  told.delete(userId);
}
function clearNoticeHints() {
  told.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  allNotices,
  changeNotice,
  clearNoticeHints,
  forgetNoticeHint,
  mentionNewNotices,
  mentionNoticesAfterCommand,
  postNotice,
  readNotice,
  readNoticeFeed,
  removeNotice
});
//# sourceMappingURL=noticeActions.util.js.map