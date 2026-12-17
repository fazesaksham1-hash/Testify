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
var blacklist_exports = {};
__export(blacklist_exports, {
  openToTheBlacklisted: () => openToTheBlacklisted,
  refuseBlacklisted: () => refuseBlacklisted
});
module.exports = __toCommonJS(blacklist_exports);
var import_factory = require("hono/factory");
var import_errors = require("../errors.js");
var import_blacklistRepository = require("../../database/repositories/blacklistRepository.js");
const OPEN = [
  { methods: ["GET", "HEAD"], path: /^\/api\/(?:health|bot|site|status)(?:\/[^?]*)?$/ },
  { methods: ["GET", "HEAD"], path: /^\/api\/support(?:\/articles\/[^/]+)?$/ },
  { methods: ["GET", "HEAD"], path: /^\/api\/auth\/(?:setup|login|callback|me)$/ },
  { methods: ["POST"], path: /^\/api\/auth\/(?:logout|logout-all|erase)$/ }
];
function openToTheBlacklisted(method, path) {
  return OPEN.some((route) => route.methods.includes(method) && route.path.test(path));
}
const refuseBlacklisted = (0, import_factory.createMiddleware)(async (context, next) => {
  const session = context.get("session");
  if (session !== void 0 && !openToTheBlacklisted(context.req.method, context.req.path) && await (0, import_blacklistRepository.findBlacklistEntry)(session.userId) !== null) {
    throw (0, import_errors.forbidden)("blacklisted", "You are blocked from using this bot. You can still delete your data.");
  }
  await next();
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  openToTheBlacklisted,
  refuseBlacklisted
});
//# sourceMappingURL=blacklist.js.map