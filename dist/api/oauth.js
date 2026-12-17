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
var oauth_exports = {};
__export(oauth_exports, {
  missingSettings: () => missingSettings,
  oauthConfigFrom: () => oauthConfigFrom,
  requireOauth: () => requireOauth
});
module.exports = __toCommonJS(oauth_exports);
var import_errors = require("./errors.js");
var import_infra = require("../lib/infra/index.js");
const REQUIRED = ["DISCORD_CLIENT_SECRET", "DASHBOARD_BASE_URL", "DASHBOARD_SESSION_SECRET"];
function missingSettings(env) {
  return REQUIRED.filter((key) => env[key] === void 0);
}
function oauthConfigFrom(env) {
  if (env.DISCORD_CLIENT_SECRET === void 0) return null;
  if (env.DASHBOARD_BASE_URL === void 0) return null;
  if (env.DASHBOARD_SESSION_SECRET === void 0) return null;
  return {
    clientId: env.DISCORD_CLIENT_ID,
    clientSecret: env.DISCORD_CLIENT_SECRET,
    baseUrl: env.DASHBOARD_BASE_URL,
    box: (0, import_infra.createSecretBox)(env.DASHBOARD_SESSION_SECRET),
    sessionTtlDays: env.DASHBOARD_SESSION_TTL_DAYS
  };
}
function requireOauth(context) {
  const oauth = context.get("oauth");
  if (oauth === null) {
    throw new import_errors.ApiProblem(503, "setup_required", "The dashboard has not been configured yet. See /setup.");
  }
  return oauth;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  missingSettings,
  oauthConfigFrom,
  requireOauth
});
//# sourceMappingURL=oauth.js.map