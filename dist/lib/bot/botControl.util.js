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
var botControl_util_exports = {};
__export(botControl_util_exports, {
  controlState: () => controlState,
  pause: () => pause,
  resume: () => resume
});
module.exports = __toCommonJS(botControl_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
function gatewayStateOf(client) {
  if (client.paused) return "paused";
  return client.isReady() ? "online" : "connecting";
}
function controlState(client) {
  return {
    gateway: gatewayStateOf(client),
    since: client.pausedAt === null ? null : new Date(client.pausedAt).toISOString(),
    guilds: client.guilds.cache.size,
    // -1 is discord.js's not-measured-yet.
    pingMs: client.isReady() && client.ws.ping >= 0 ? Math.round(client.ws.ping) : null
  };
}
function pause(client, now = Date.now()) {
  client.paused = true;
  client.pausedAt = now;
  setPresence(client, "invisible", "paused from the dashboard");
  client.logger.warn("[CONTROL] The bot was paused from the dashboard. No commands will run until it is resumed.");
  return controlState(client);
}
function resume(client) {
  client.paused = false;
  client.pausedAt = null;
  setPresence(client, "online", "/help");
  client.logger.info("[CONTROL] The bot was resumed from the dashboard.");
  return controlState(client);
}
function setPresence(client, status, name) {
  try {
    client.user?.setPresence({ status, activities: [{ name, type: import_discord.ActivityType.Custom }] });
  } catch (error) {
    client.logger.debug({ err: (0, import_errors.toError)(error) }, "[CONTROL] Could not set the presence");
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  controlState,
  pause,
  resume
});
//# sourceMappingURL=botControl.util.js.map