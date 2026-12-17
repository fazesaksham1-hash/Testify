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
var security_exports = {};
__export(security_exports, {
  indexable: () => indexable,
  securityHeaders: () => securityHeaders
});
module.exports = __toCommonJS(security_exports);
var import_factory = require("hono/factory");
const CSP = [
  "default-src 'self'",
  "img-src 'self' https://cdn.discordapp.com data:",
  "script-src 'self'",
  // Tailwind and Radix set inline styles. A style injection cannot execute script under this policy.
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  // Clickjacking matters here: one framed click can wipe a guild's economy.
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'"
].join("; ");
const INDEXABLE = /^\/(?:docs(?:\/[\w-]+)?|source-code|terms|privacy)?\/?$/;
function indexable(path) {
  return INDEXABLE.test(path);
}
function securityHeaders(env) {
  const overTls = env.DASHBOARD_BASE_URL?.startsWith("https://") === true;
  return (0, import_factory.createMiddleware)(async (context, next) => {
    await next();
    context.header("Content-Security-Policy", CSP);
    context.header("X-Frame-Options", "DENY");
    context.header("X-Content-Type-Options", "nosniff");
    context.header("Referrer-Policy", "no-referrer");
    context.header("Cross-Origin-Opener-Policy", "same-origin");
    context.header("Cross-Origin-Resource-Policy", "same-origin");
    context.header("Permissions-Policy", "camera=(), microphone=(), geolocation=(), interest-cohort=()");
    if (!indexable(context.req.path)) context.header("X-Robots-Tag", "noindex, nofollow, noarchive");
    if (overTls) context.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    if (context.req.path.startsWith("/api/")) context.header("Cache-Control", "no-store");
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  indexable,
  securityHeaders
});
//# sourceMappingURL=security.js.map