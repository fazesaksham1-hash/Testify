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
var cookies_exports = {};
__export(cookies_exports, {
  CSRF_COOKIE: () => CSRF_COOKIE,
  OAUTH_COOKIE: () => OAUTH_COOKIE,
  SESSION_COOKIE: () => SESSION_COOKIE,
  clearAuthCookies: () => clearAuthCookies,
  cookieName: () => cookieName,
  readAnyCookie: () => readAnyCookie,
  readCookie: () => readCookie,
  setCsrfCookie: () => setCsrfCookie,
  setOauthCookie: () => setOauthCookie,
  setSessionCookie: () => setSessionCookie
});
module.exports = __toCommonJS(cookies_exports);
var import_cookie = require("hono/cookie");
const SESSION_COOKIE = "dash_session";
const CSRF_COOKIE = "dash_csrf";
const OAUTH_COOKIE = "dash_oauth";
const HOST_ONLY = "__Host-";
const OAUTH_COOKIE_MAX_AGE = 600;
function secureFor(env) {
  return env.NODE_ENV !== "development";
}
function cookieName(env, cookie) {
  return secureFor(env) ? `${HOST_ONLY}${cookie}` : cookie;
}
function setSessionCookie(context, env, id, maxAgeSeconds) {
  (0, import_cookie.setCookie)(context, cookieName(env, SESSION_COOKIE), id, {
    httpOnly: true,
    secure: secureFor(env),
    sameSite: "Lax",
    path: "/",
    maxAge: maxAgeSeconds
  });
}
function setCsrfCookie(context, env, secret, maxAgeSeconds) {
  (0, import_cookie.setCookie)(context, cookieName(env, CSRF_COOKIE), secret, {
    httpOnly: false,
    secure: secureFor(env),
    sameSite: "Lax",
    path: "/",
    maxAge: maxAgeSeconds
  });
}
function setOauthCookie(context, env, value) {
  (0, import_cookie.setCookie)(context, cookieName(env, OAUTH_COOKIE), value, {
    httpOnly: true,
    secure: secureFor(env),
    sameSite: "Lax",
    path: "/",
    maxAge: OAUTH_COOKIE_MAX_AGE
  });
}
function clearAuthCookies(context, env) {
  for (const cookie of [SESSION_COOKIE, CSRF_COOKIE, OAUTH_COOKIE]) {
    (0, import_cookie.deleteCookie)(context, cookieName(env, cookie), { path: "/", secure: secureFor(env), sameSite: "Lax" });
  }
}
function readCookie(context, env, cookie) {
  return (0, import_cookie.getCookie)(context, cookieName(env, cookie)) ?? null;
}
function readAnyCookie(context, cookie) {
  return (0, import_cookie.getCookie)(context, `${HOST_ONLY}${cookie}`) ?? (0, import_cookie.getCookie)(context, cookie) ?? null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CSRF_COOKIE,
  OAUTH_COOKIE,
  SESSION_COOKIE,
  clearAuthCookies,
  cookieName,
  readAnyCookie,
  readCookie,
  setCsrfCookie,
  setOauthCookie,
  setSessionCookie
});
//# sourceMappingURL=cookies.js.map