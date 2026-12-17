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
var ownerNotices_exports = {};
__export(ownerNotices_exports, {
  ownerNotices: () => ownerNotices
});
module.exports = __toCommonJS(ownerNotices_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_notices = require("../../lib/notices/index.js");
var import_shared = require("@testify/shared");
const ownerNotices = new import_hono.Hono();
ownerNotices.use("*", import_session.requireOwner);
ownerNotices.get("/", async (context) => context.json(await (0, import_notices.allNotices)()));
ownerNotices.post("/", async (context) => {
  const input = await (0, import_validate.parseBody)(context, import_shared.noticeInput);
  const notice = await (0, import_notices.postNotice)(input, context.get("session")?.userId ?? "");
  await (0, import_audit.auditChange)(context, {
    action: "notice.post",
    summary: `Posted the notification "${notice.title}"`,
    after: notice
  });
  return context.json(notice, 201);
});
ownerNotices.patch("/:noticeId", async (context) => {
  const { noticeId } = (0, import_validate.parseParams)(context, import_shared.noticeParams);
  const patch = await (0, import_validate.parseBody)(context, import_shared.noticePatch);
  const before = await (0, import_notices.readNotice)(noticeId);
  const notice = await (0, import_notices.changeNotice)(noticeId, patch);
  await (0, import_audit.auditChange)(context, {
    action: "notice.update",
    summary: patch.notifyAgain === true ? `Told everybody again about "${notice.title}"` : `Changed the notification "${notice.title}"`,
    before,
    after: notice
  });
  return context.json(notice);
});
ownerNotices.delete("/:noticeId", async (context) => {
  const { noticeId } = (0, import_validate.parseParams)(context, import_shared.noticeParams);
  const before = await (0, import_notices.readNotice)(noticeId);
  await (0, import_notices.removeNotice)(noticeId);
  await (0, import_audit.auditChange)(context, {
    action: "notice.remove",
    summary: `Removed the notification "${before.title}"`,
    before
  });
  return context.body(null, 204);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ownerNotices
});
//# sourceMappingURL=ownerNotices.js.map