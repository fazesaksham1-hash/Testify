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
var deleteMyData_exports = {};
__export(deleteMyData_exports, {
  default: () => deleteMyData_default
});
module.exports = __toCommonJS(deleteMyData_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_account = require("../lib/account/index.js");
var import_shared = require("@testify/shared");
var deleteMyData_default = (0, import_button.defineButton)({
  id: import_account.ERASE_PANEL_ID,
  ownerOnly: true,
  async run(interaction, context) {
    const userId = context.args.at(-1);
    if (userId !== interaction.user.id) return;
    switch (context.action) {
      case "cancel":
        if (!interaction.isButton()) return;
        await interaction.update((0, import_account.eraseCancelled)());
        return;
      case "confirm":
        if (!interaction.isButton()) return;
        await interaction.showModal((0, import_account.eraseConfirmForm)(userId, interaction.user.username));
        return;
      case "erase": {
        if (!interaction.isModalSubmit() || !interaction.isFromMessage()) return;
        const typed = interaction.fields.getTextInputValue(import_account.ERASE_CONFIRM_FIELD);
        if (!(0, import_shared.confirmsName)(typed, interaction.user.username, userId)) {
          await interaction.update((0, import_account.erasePanel)(userId, "That was not your username, so nothing was deleted."));
          return;
        }
        await interaction.deferUpdate();
        await (0, import_account.eraseAccount)(context.client, userId);
        await interaction.editReply((0, import_account.eraseDone)()).catch(
          () => interaction.followUp({ ...(0, import_account.eraseDone)(), flags: import_discord.MessageFlags.Ephemeral | import_discord.MessageFlags.IsComponentsV2 })
        );
        return;
      }
      default:
        return;
    }
  }
});
//# sourceMappingURL=deleteMyData.js.map