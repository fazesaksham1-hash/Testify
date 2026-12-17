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
var health_exports = {};
__export(health_exports, {
  health: () => health
});
module.exports = __toCommonJS(health_exports);
var import_hono = require("hono");
var import_connection = require("../../database/connection.js");
const health = new import_hono.Hono().get("/", (context) => {
  const client = context.get("client");
  const connected = (0, import_connection.databaseConnected)();
  const body = {
    ok: client.isReady() && connected,
    uptimeMs: Date.now() - client.startedAt,
    discord: client.isReady() ? "ready" : "connecting",
    database: connected ? "connected" : "disconnected"
  };
  return context.json(body);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  health
});
//# sourceMappingURL=health.js.map