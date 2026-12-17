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
var dashboard_util_exports = {};
__export(dashboard_util_exports, {
  dashboardHint: () => dashboardHint,
  dashboardUrl: () => dashboardUrl,
  siteUrl: () => siteUrl,
  websiteLine: () => websiteLine
});
module.exports = __toCommonJS(dashboard_util_exports);
function siteUrl(env) {
  if (!env.DASHBOARD_ENABLED && !env.SITE_ENABLED) return null;
  return env.DASHBOARD_BASE_URL ?? `http://${env.DASHBOARD_BIND}:${String(env.DASHBOARD_PORT)}`;
}
function websiteLine(env) {
  const url = siteUrl(env) ?? "";
  return env.DASHBOARD_ENABLED ? url : `${url} \xB7 docs only, the dashboard is off`;
}
function dashboardUrl(env) {
  return env.DASHBOARD_ENABLED ? siteUrl(env) : null;
}
function dashboardHint(env, path) {
  const url = dashboardUrl(env);
  if (url === null) return null;
  return `You can also set this up in a browser: ${url}${path}`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  dashboardHint,
  dashboardUrl,
  siteUrl,
  websiteLine
});
//# sourceMappingURL=dashboard.util.js.map