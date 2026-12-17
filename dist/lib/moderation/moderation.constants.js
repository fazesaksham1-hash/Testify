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
var moderation_constants_exports = {};
__export(moderation_constants_exports, {
  ANTILINK_PANEL_ID: () => ANTILINK_PANEL_ID,
  AUDIT_PANEL_ID: () => AUDIT_PANEL_ID,
  DEFAULT_REASON: () => DEFAULT_REASON,
  MODERATION_FORM_ID: () => MODERATION_FORM_ID,
  TIMEOUT_MENU: () => TIMEOUT_MENU,
  WARN_LADDER_ID: () => WARN_LADDER_ID,
  WARN_MENU: () => WARN_MENU
});
module.exports = __toCommonJS(moderation_constants_exports);
var import_discord = require("discord.js");
const ANTILINK_PANEL_ID = "antilink";
const AUDIT_PANEL_ID = "audit";
const DEFAULT_REASON = "No reason provided";
const WARN_LADDER_ID = "warnladder";
const MODERATION_FORM_ID = "modform";
const WARN_MENU = { switchedBy: "warn", permissions: [import_discord.PermissionFlagsBits.ModerateMembers] };
const TIMEOUT_MENU = {
  switchedBy: "mute",
  permissions: [import_discord.PermissionFlagsBits.ModerateMembers],
  botPermissions: [import_discord.PermissionFlagsBits.ModerateMembers]
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ANTILINK_PANEL_ID,
  AUDIT_PANEL_ID,
  DEFAULT_REASON,
  MODERATION_FORM_ID,
  TIMEOUT_MENU,
  WARN_LADDER_ID,
  WARN_MENU
});
//# sourceMappingURL=moderation.constants.js.map