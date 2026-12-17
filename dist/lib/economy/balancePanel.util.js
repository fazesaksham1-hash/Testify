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
var balancePanel_util_exports = {};
__export(balancePanel_util_exports, {
  balancePanel: () => balancePanel
});
module.exports = __toCommonJS(balancePanel_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_economy = require("./economy.constants.js");
var import_format = require("../format/format.util.js");
function balancePanel(view, ownerId) {
  const total = view.wallet + view.bank;
  const body = `## \u{1F4B0} ${(0, import_format.escapeMarkdown)(view.username)}'s balance
${import_theme.theme.emoji.wallet} **Wallet** ${(0, import_format.formatNumber)(view.wallet)}
${import_theme.theme.emoji.bank} **Bank** ${(0, import_format.formatNumber)(view.bank)}
${import_theme.theme.emoji.coin} **Total** ${(0, import_format.formatNumber)(total)}`;
  const parts = [
    view.note !== void 0 ? (0, import_containers.text)(`\u2705 ${view.note}`) : void 0,
    view.note !== void 0 ? (0, import_containers.divider)() : void 0,
    (0, import_containers.sectionWithThumbnail)(body, view.avatarUrl, `${view.username}'s avatar`)
  ].filter((part) => part !== void 0);
  if (!view.own) return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "economy", parts }));
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      category: "economy",
      parts: [
        ...parts,
        (0, import_containers.divider)(),
        (0, import_components.row)(
          (0, import_components.button)({
            id: (0, import_button.customId)(import_economy.BALANCE_PANEL_ID, "dep", ownerId),
            label: "Deposit",
            emoji: import_theme.theme.emoji.bank,
            disabled: view.wallet <= 0
          }),
          (0, import_components.button)({
            id: (0, import_button.customId)(import_economy.BALANCE_PANEL_ID, "wit", ownerId),
            label: "Withdraw",
            emoji: import_theme.theme.emoji.wallet,
            disabled: view.bank <= 0
          }),
          (0, import_components.button)({
            id: (0, import_button.customId)(import_economy.BALANCE_PANEL_ID, "daily", ownerId),
            label: "Daily",
            style: import_discord.ButtonStyle.Success,
            disabled: view.dailyReady === false
          })
        ),
        (0, import_components.row)(
          (0, import_components.button)({ id: (0, import_button.customId)(import_economy.BALANCE_PANEL_ID, "shop", ownerId), label: "Shop", emoji: "\u{1F6D2}" }),
          (0, import_components.button)({ id: (0, import_button.customId)(import_economy.BALANCE_PANEL_ID, "inv", ownerId), label: "Inventory", emoji: "\u{1F392}" }),
          (0, import_components.button)({ id: (0, import_button.customId)(import_economy.BALANCE_PANEL_ID, "refresh", ownerId), label: "Refresh", emoji: "\u{1F504}" })
        )
      ]
    })
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  balancePanel
});
//# sourceMappingURL=balancePanel.util.js.map