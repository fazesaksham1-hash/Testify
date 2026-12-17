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
var roles_constants_exports = {};
__export(roles_constants_exports, {
  POWERFUL_PERMISSIONS: () => POWERFUL_PERMISSIONS,
  ROLE_MENU_ADMIN_ID: () => ROLE_MENU_ADMIN_ID,
  ROLE_MENU_ID: () => ROLE_MENU_ID
});
module.exports = __toCommonJS(roles_constants_exports);
var import_discord = require("discord.js");
const ROLE_MENU_ID = "rolemenu";
const ROLE_MENU_ADMIN_ID = "rolemenuadmin";
const POWERFUL_PERMISSIONS = [
  import_discord.PermissionFlagsBits.Administrator,
  import_discord.PermissionFlagsBits.ManageGuild,
  import_discord.PermissionFlagsBits.ManageRoles,
  import_discord.PermissionFlagsBits.ManageChannels,
  import_discord.PermissionFlagsBits.ManageWebhooks,
  import_discord.PermissionFlagsBits.ManageMessages,
  import_discord.PermissionFlagsBits.ManageNicknames,
  import_discord.PermissionFlagsBits.ManageThreads,
  import_discord.PermissionFlagsBits.ManageEvents,
  import_discord.PermissionFlagsBits.ManageGuildExpressions,
  import_discord.PermissionFlagsBits.BanMembers,
  import_discord.PermissionFlagsBits.KickMembers,
  import_discord.PermissionFlagsBits.ModerateMembers,
  import_discord.PermissionFlagsBits.MentionEveryone,
  import_discord.PermissionFlagsBits.ViewAuditLog
];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  POWERFUL_PERMISSIONS,
  ROLE_MENU_ADMIN_ID,
  ROLE_MENU_ID
});
//# sourceMappingURL=roles.constants.js.map