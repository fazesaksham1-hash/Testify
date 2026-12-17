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
var timeOut_menu_exports = {};
__export(timeOut_menu_exports, {
  default: () => timeOut_menu_default
});
module.exports = __toCommonJS(timeOut_menu_exports);
var import_contextMenu = require("../core/contextMenu.js");
var import_moderation = require("../lib/moderation/index.js");
var timeOut_menu_default = (0, import_contextMenu.defineContextMenu)({
  name: "Time out",
  description: "Times a member out for as long as is typed in a form, exactly as `/mute` does.",
  type: "user",
  ...import_moderation.TIMEOUT_MENU,
  async run(interaction) {
    const target = interaction.targetUser;
    (0, import_moderation.assertMenuTarget)(interaction.member, target, interaction.targetMember, interaction.client.user.id, true);
    await interaction.showModal((0, import_moderation.timeoutForm)(target, interaction.user.id));
  }
});
//# sourceMappingURL=timeOut.menu.js.map