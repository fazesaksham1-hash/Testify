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
var healthProbe_util_exports = {};
__export(healthProbe_util_exports, {
  healthUrl: () => healthUrl,
  isHealthy: () => isHealthy
});
module.exports = __toCommonJS(healthProbe_util_exports);
function healthUrl(env) {
  if (!env.SITE_ENABLED && !env.DASHBOARD_ENABLED) return null;
  const everywhere = env.DASHBOARD_BIND === "0.0.0.0" || env.DASHBOARD_BIND === "::";
  const host = everywhere ? "127.0.0.1" : env.DASHBOARD_BIND;
  return `http://${host.includes(":") ? `[${host}]` : host}:${String(env.DASHBOARD_PORT)}/api/health`;
}
function isHealthy(body) {
  return typeof body === "object" && body !== null && body.ok === true;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  healthUrl,
  isHealthy
});
//# sourceMappingURL=healthProbe.util.js.map