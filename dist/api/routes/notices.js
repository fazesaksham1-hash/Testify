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
var notices_exports = {};
__export(notices_exports, {
  notices: () => notices
});
module.exports = __toCommonJS(notices_exports);
var import_hono = require("hono");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_notices = require("../../lib/notices/index.js");
const notices = new import_hono.Hono();
notices.use("*", import_session.requireAuth);
function readerOf(context) {
  const userId = context.get("session")?.userId;
  if (userId === void 0) throw (0, import_errors.unauthorised)();
  return userId;
}
notices.get("/", async (context) => context.json(await (0, import_notices.readNoticeFeed)(readerOf(context))));
notices.post("/seen", async (context) => context.json(await (0, import_notices.readNoticeFeed)(readerOf(context), { markRead: true })));
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  notices
});
//# sourceMappingURL=notices.js.map