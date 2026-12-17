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
var contextMenu_exports = {};
__export(contextMenu_exports, {
  buildContextMenu: () => buildContextMenu,
  defineContextMenu: () => defineContextMenu,
  menuKey: () => menuKey
});
module.exports = __toCommonJS(contextMenu_exports);
var import_discord = require("discord.js");
function defineContextMenu(menu) {
  return menu;
}
function menuKey(menu) {
  return `menu: ${menu.name}`;
}
function buildContextMenu(menu, localise = () => void 0) {
  return new import_discord.ContextMenuCommandBuilder().setName(menu.name).setNameLocalizations(localise(menuKey(menu)) ?? null).setType(menu.type === "user" ? import_discord.ApplicationCommandType.User : import_discord.ApplicationCommandType.Message).setContexts(import_discord.InteractionContextType.Guild).setDefaultMemberPermissions(
    menu.permissions === void 0 || menu.permissions.length === 0 ? null : new import_discord.PermissionsBitField(menu.permissions).bitfield
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildContextMenu,
  defineContextMenu,
  menuKey
});
//# sourceMappingURL=contextMenu.js.map