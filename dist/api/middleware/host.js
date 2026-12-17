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
var host_exports = {};
__export(host_exports, {
  refuseUnknownHost: () => refuseUnknownHost,
  servesHost: () => servesHost
});
module.exports = __toCommonJS(host_exports);
var import_node_net = require("node:net");
var import_factory = require("hono/factory");
var import_errors = require("../errors.js");
const PRIVATE_SUFFIXES = [".localhost", ".local", ".internal", ".home.arpa"];
const NAMED_REFUSALS = 20;
function servesHost(hostname, env) {
  if (env.DASHBOARD_BASE_URL === void 0) return true;
  const name = hostname.toLowerCase().replace(/\.$/, "");
  if (name === new URL(env.DASHBOARD_BASE_URL).hostname.toLowerCase()) return true;
  if (name === env.DASHBOARD_BIND.toLowerCase()) return true;
  if ((0, import_node_net.isIP)(name.replace(/^\[(.*)\]$/, "$1")) !== 0) return true;
  if (!name.includes(".")) return true;
  return PRIVATE_SUFFIXES.some((suffix) => name.endsWith(suffix));
}
function refuseUnknownHost(env) {
  const named = /* @__PURE__ */ new Set();
  return (0, import_factory.createMiddleware)(async (context, next) => {
    if (context.req.path === "/api/health") {
      await next();
      return;
    }
    const hostname = new URL(context.req.url).hostname;
    if (!servesHost(hostname, env)) {
      if (named.size < NAMED_REFUSALS && !named.has(hostname)) {
        named.add(hostname);
        context.get("client").logger.warn(
          { host: hostname },
          "[API] Refused a request addressed to a name this server does not answer to. If people reach the dashboard there, set DASHBOARD_BASE_URL to it."
        );
      }
      throw new import_errors.ApiProblem(421, "unknown_host", "This server does not answer to that address.");
    }
    await next();
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  refuseUnknownHost,
  servesHost
});
//# sourceMappingURL=host.js.map