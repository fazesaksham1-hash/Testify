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
var reportMessage_menu_exports = {};
__export(reportMessage_menu_exports, {
  default: () => reportMessage_menu_default
});
module.exports = __toCommonJS(reportMessage_menu_exports);
var import_contextMenu = require("../core/contextMenu.js");
var import_modmail = require("../lib/modmail/index.js");
var reportMessage_menu_default = (0, import_contextMenu.defineContextMenu)({
  name: "Report message",
  description: "Sends a message, and what is wrong with it, to the server's mod mail channel.",
  type: "message",
  ...import_modmail.REPORT_MENU,
  async run(interaction) {
    await (0, import_modmail.reportDestination)(interaction.guild, interaction.user.id, interaction.targetMessage);
    await interaction.showModal((0, import_modmail.reportForm)(interaction.targetMessage, interaction.user.id));
  }
});
//# sourceMappingURL=reportMessage.menu.js.map