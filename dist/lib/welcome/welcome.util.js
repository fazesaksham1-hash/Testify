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
var welcome_util_exports = {};
__export(welcome_util_exports, {
  DEFAULT_WELCOME_MESSAGE: () => import_shared.DEFAULT_WELCOME_MESSAGE,
  PLACEHOLDER_HELP: () => PLACEHOLDER_HELP,
  WELCOME_LIMITS: () => import_shared.WELCOME_LIMITS,
  WELCOME_PLACEHOLDERS: () => import_shared.WELCOME_PLACEHOLDERS,
  WELCOME_STYLES: () => import_shared.WELCOME_STYLES,
  checkBackground: () => checkBackground,
  fillTemplate: () => import_shared.fillTemplate,
  isWelcomeStyle: () => import_shared.isWelcomeStyle,
  normaliseWelcome: () => normaliseWelcome
});
module.exports = __toCommonJS(welcome_util_exports);
var import_shared = require("@testify/shared");
const PLACEHOLDER_HELP = {
  "{user}": "Mentions them",
  "{username}": "Their name, unlinked",
  "{server}": "This server's name",
  "{count}": "How many members there are now"
};
function normaliseWelcome(settings) {
  if (settings === null) return null;
  return {
    channelId: settings.channelId,
    message: settings.message,
    style: settings.style ?? (settings.isEmbed ? "embed" : "text"),
    hasBackground: (settings.background?.data.byteLength ?? 0) > 0
  };
}
function checkBackground(file) {
  if (!file.contentType?.startsWith("image/")) {
    return { ok: false, reason: "That is not an image. Upload a PNG, JPG or WebP." };
  }
  if (file.contentType.includes("gif")) {
    return { ok: false, reason: "Animated GIFs cannot be used \u2014 the card is a still image. Try a PNG or JPG." };
  }
  if (file.size > import_shared.WELCOME_LIMITS.maxBackgroundBytes) {
    const megabytes = Math.round(import_shared.WELCOME_LIMITS.maxBackgroundBytes / 1024 / 1024);
    return { ok: false, reason: `That image is too large. Keep it under ${megabytes} MB.` };
  }
  return { ok: true };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_WELCOME_MESSAGE,
  PLACEHOLDER_HELP,
  WELCOME_LIMITS,
  WELCOME_PLACEHOLDERS,
  WELCOME_STYLES,
  checkBackground,
  fillTemplate,
  isWelcomeStyle,
  normaliseWelcome
});
//# sourceMappingURL=welcome.util.js.map