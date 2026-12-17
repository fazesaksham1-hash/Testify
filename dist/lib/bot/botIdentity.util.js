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
var botIdentity_util_exports = {};
__export(botIdentity_util_exports, {
  botIdentity: () => botIdentity,
  forgetBotIdentity: () => forgetBotIdentity,
  identityOf: () => identityOf
});
module.exports = __toCommonJS(botIdentity_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_instance = require("../../config/instance.js");
var import_brand = require("../../core/brand.js");
var import_errors = require("../../core/errors.js");
const TTL_MS = import_constants.HOUR_MS;
const SIZE = 256;
let cached = null;
let connecting = null;
const CONNECTING_TTL_MS = import_constants.MINUTE_MS;
function forgetBotIdentity() {
  cached = null;
  connecting = null;
}
function hexOf(colour) {
  return typeof colour === "number" ? `#${colour.toString(16).padStart(6, "0")}` : null;
}
function identityOf(user) {
  return {
    id: user.id,
    name: (0, import_brand.botName)(),
    username: user.username,
    avatarUrl: user.displayAvatarURL({ size: SIZE }),
    bannerUrl: user.bannerURL({ size: 1024 }) ?? null,
    accentColour: hexOf(user.accentColor),
    supportUrl: (0, import_instance.instanceConfig)().supportServer,
    repositoryUrl: (0, import_instance.instanceConfig)().repository
  };
}
async function connectingIdentity(client, now) {
  if (connecting !== null && now - connecting.at < CONNECTING_TTL_MS) return connecting.value;
  try {
    const user = await client.rest.get(import_discord.Routes.user());
    client.restName = user.username;
    const cdn = client.rest.cdn;
    const value = {
      id: user.id,
      name: (0, import_brand.botName)(),
      username: user.username,
      avatarUrl: user.avatar === null ? (
        // Discord's own rule for which default avatar a user without one is shown.
        cdn.defaultAvatar(Number((BigInt(user.id) >> 22n) % 6n))
      ) : cdn.avatar(user.id, user.avatar, { size: SIZE }),
      bannerUrl: typeof user.banner === "string" ? cdn.banner(user.id, user.banner, { size: 1024 }) : null,
      accentColour: hexOf(user.accent_color),
      supportUrl: (0, import_instance.instanceConfig)().supportServer,
      repositoryUrl: (0, import_instance.instanceConfig)().repository
    };
    connecting = { value, at: now };
    return value;
  } catch (error) {
    client.logger.debug({ err: (0, import_errors.toError)(error) }, "[DASHBOARD] Could not read the bot's profile while it connects.");
    return null;
  }
}
async function botIdentity(client, now = Date.now()) {
  if (!client.isReady()) return connectingIdentity(client, now);
  if (cached !== null && now - cached.at < TTL_MS) return cached.value;
  try {
    await client.user.fetch();
  } catch (error) {
    client.logger.debug({ err: (0, import_errors.toError)(error) }, "[DASHBOARD] Could not fetch the bot's profile for its banner.");
  }
  const value = identityOf(client.user);
  cached = { value, at: now };
  return value;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  botIdentity,
  forgetBotIdentity,
  identityOf
});
//# sourceMappingURL=botIdentity.util.js.map