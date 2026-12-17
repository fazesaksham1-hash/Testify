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
var csrf_exports = {};
__export(csrf_exports, {
  verifyCsrf: () => verifyCsrf
});
module.exports = __toCommonJS(csrf_exports);
var import_factory = require("hono/factory");
var import_cookies = require("../cookies.js");
var import_errors = require("../errors.js");
var import_infra = require("../../lib/infra/index.js");
const CSRF_HEADER = "x-csrf-token";
const READ_ONLY = /* @__PURE__ */ new Set(["GET", "HEAD", "OPTIONS"]);
const verifyCsrf = (0, import_factory.createMiddleware)(async (context, next) => {
  if (READ_ONLY.has(context.req.method)) {
    await next();
    return;
  }
  const header = context.req.header(CSRF_HEADER) ?? "";
  const cookie = (0, import_cookies.readCookie)(context, context.get("env"), import_cookies.CSRF_COOKIE) ?? "";
  const session = context.get("session");
  const expected = session?.csrfSecret ?? cookie;
  if (header === "" || cookie === "" || !(0, import_infra.secretsMatch)(header, cookie) || !(0, import_infra.secretsMatch)(header, expected)) {
    throw (0, import_errors.forbidden)("csrf", "That request could not be verified. Reload the page and try again.");
  }
  await next();
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  verifyCsrf
});
//# sourceMappingURL=csrf.js.map