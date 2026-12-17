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
var runtime_util_exports = {};
__export(runtime_util_exports, {
  botVersion: () => botVersion,
  runtimeInfo: () => runtimeInfo
});
module.exports = __toCommonJS(runtime_util_exports);
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var import_discord = require("discord.js");
var import_instance = require("../../config/instance.js");
var import_paths = require("../../core/paths.js");
const UNKNOWN = "unknown";
let cachedVersion = null;
function botVersion() {
  if (cachedVersion !== null) return cachedVersion;
  try {
    const raw = (0, import_node_fs.readFileSync)((0, import_node_path.resolve)((0, import_paths.repoRoot)(), "package.json"), "utf8");
    const parsed = JSON.parse(raw);
    cachedVersion = typeof parsed.version === "string" ? parsed.version : UNKNOWN;
  } catch {
    cachedVersion = UNKNOWN;
  }
  return cachedVersion;
}
const MB = 1024 * 1024;
function runtimeInfo(client, now = Date.now()) {
  const memory = process.memoryUsage();
  return {
    version: botVersion(),
    nodeVersion: process.version,
    discordVersion: import_discord.version,
    platform: `${process.platform} ${process.arch}`,
    environment: client.env.NODE_ENV,
    startedAt: new Date(client.startedAt).toISOString(),
    uptimeMs: now - client.startedAt,
    memoryMb: {
      heapUsed: Math.round(memory.heapUsed / MB),
      heapTotal: Math.round(memory.heapTotal / MB),
      rss: Math.round(memory.rss / MB)
    },
    // Linked rather than checked: a bot that calls home on a timer is not something to ship by default.
    repositoryUrl: (0, import_instance.instanceConfig)().repository,
    commands: client.commands.size,
    events: client.eventNames().length,
    guilds: client.guilds.cache.size,
    // -1 until the first heartbeat comes back, which is what discord.js reports before the gateway settles.
    gatewayPingMs: Math.round(client.ws.ping),
    shards: client.ws.shards.size,
    cachedUsers: client.users.cache.size,
    cachedChannels: client.channels.cache.size
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  botVersion,
  runtimeInfo
});
//# sourceMappingURL=runtime.util.js.map