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
var warn_menu_exports = {};
__export(warn_menu_exports, {
  default: () => warn_menu_default
});
module.exports = __toCommonJS(warn_menu_exports);
var import_contextMenu = require("../core/contextMenu.js");
var import_moderation = require("../lib/moderation/index.js");
var warn_menu_default = (0, import_contextMenu.defineContextMenu)({
  name: "Warn",
  description: "Warns a member, with the reason typed in a form, exactly as `/warn create` does.",
  type: "user",
  ...import_moderation.WARN_MENU,
  async run(interaction) {
    const target = interaction.targetUser;
    (0, import_moderation.assertMenuTarget)(interaction.member, target, interaction.targetMember, interaction.client.user.id, false);
    await interaction.showModal((0, import_moderation.warnForm)(target, interaction.user.id));
  }
});
//# sourceMappingURL=warn.menu.js.map