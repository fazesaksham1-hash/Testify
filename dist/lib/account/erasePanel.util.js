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
var erasePanel_util_exports = {};
__export(erasePanel_util_exports, {
  eraseCancelled: () => eraseCancelled,
  eraseConfirmForm: () => eraseConfirmForm,
  eraseDone: () => eraseDone,
  erasePanel: () => erasePanel
});
module.exports = __toCommonJS(erasePanel_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_brand = require("../../core/brand.js");
var import_button = require("../../core/button.js");
var import_account = require("./account.constants.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
function erasePanel(userId, notice) {
  const parts = [];
  if (notice !== void 0) parts.push((0, import_containers.text)(`-# ${import_theme.theme.emoji.warning} ${notice}`));
  parts.push(
    (0, import_containers.text)(
      `## \u{1F5D1}\uFE0F Delete my data
This deletes everything ${(0, import_brand.botName)()} keeps about you, in every server, straight away. **It can\u2019t be undone, and there is no way to bring it back.**`
    ),
    (0, import_containers.divider)(),
    (0, import_containers.text)(
      [
        "### What goes",
        "- Your wallet, bank, items and pets, your casino records, your levels and XP, and your lottery tickets.",
        "- Your birthdays, reminders, away notes and profile, the ideas you posted and their posts, and your votes on other ideas.",
        `- The commands you ran, how many messages you sent each day, when you joined or left, the messages you sent ${(0, import_brand.botName)()} directly, and every dashboard sign-in.`
      ].join("\n")
    ),
    (0, import_containers.text)(
      [
        "### What stays",
        "- Warnings, cases, softbans and blocks against you, or anybody could wipe their own record.",
        "- Anything you did for a server, such as a case you opened or a setting you changed, with your name taken off."
      ].join("\n")
    ),
    (0, import_containers.divider)(),
    (0, import_components.row)(
      (0, import_components.button)({ id: (0, import_button.customId)(import_account.ERASE_PANEL_ID, "cancel", userId), label: "Cancel", style: import_discord.ButtonStyle.Secondary }),
      (0, import_components.button)({ id: (0, import_button.customId)(import_account.ERASE_PANEL_ID, "confirm", userId), label: "Delete", style: import_discord.ButtonStyle.Danger })
    )
  );
  return (0, import_containers.containerMessage)((0, import_containers.container)({ accent: import_theme.theme.colours.error, parts }));
}
function eraseCancelled() {
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      category: "info",
      parts: [
        (0, import_containers.text)("## Nothing was deleted\nYour data is just as it was. Run `/delete-my-data` again whenever you want.")
      ]
    })
  );
}
function eraseDone() {
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      accent: import_theme.theme.colours.success,
      parts: [
        (0, import_containers.text)(
          `## ${import_theme.theme.emoji.success} Your data has been deleted
Everything ${(0, import_brand.botName)()} kept about you is gone, in every server, and you have been signed out of the dashboard everywhere. Warnings, cases and blocks against you stay with the servers they protect.`
        )
      ]
    })
  );
}
function eraseConfirmForm(userId, username) {
  return new import_discord.ModalBuilder().setCustomId((0, import_button.customId)(import_account.ERASE_PANEL_ID, "erase", userId)).setTitle("Delete my data for good").addTextDisplayComponents(
    new import_discord.TextDisplayBuilder().setContent(
      `**This is the last step.** Everything ${(0, import_brand.botName)()} keeps about you is deleted the moment you press Submit, and there is no getting it back.`
    )
  ).addLabelComponents(
    new import_discord.LabelBuilder().setLabel("Type your username to confirm").setDescription(`Your username is ${username}. Your Discord ID works too.`.slice(0, 100)).setTextInputComponent(
      new import_discord.TextInputBuilder().setCustomId(import_account.ERASE_CONFIRM_FIELD).setStyle(import_discord.TextInputStyle.Short).setRequired(true).setMaxLength(64).setPlaceholder(username)
    )
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  eraseCancelled,
  eraseConfirmForm,
  eraseDone,
  erasePanel
});
//# sourceMappingURL=erasePanel.util.js.map