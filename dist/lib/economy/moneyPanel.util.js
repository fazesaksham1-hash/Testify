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
var moneyPanel_util_exports = {};
__export(moneyPanel_util_exports, {
  amountPanel: () => amountPanel,
  moneyAction: () => moneyAction,
  moneyTitle: () => moneyTitle,
  movedNote: () => movedNote,
  movedPanel: () => movedPanel,
  parseMoneyAction: () => parseMoneyAction
});
module.exports = __toCommonJS(moneyPanel_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_economy = require("./economy.constants.js");
var import_format = require("../format/format.util.js");
const LABELS = {
  dep: { title: "Deposit", done: "Deposited", source: "wallet", emoji: import_theme.theme.emoji.bank },
  wit: { title: "Withdraw", done: "Withdrew", source: "bank", emoji: import_theme.theme.emoji.wallet }
};
const FROM_BALANCE = "bal";
function moneyAction(action, origin) {
  return origin === "balance" ? `${action}-${FROM_BALANCE}` : action;
}
function parseMoneyAction(raw) {
  const parts = raw.split("-");
  const [action] = parts;
  if (action !== "dep" && action !== "wit") return null;
  const last = parts.at(-1);
  return {
    action,
    origin: parts.includes(FROM_BALANCE) ? "balance" : "command",
    step: last === "custom" || last === "save" ? last : "amount"
  };
}
function moneyTitle(action) {
  return LABELS[action].title;
}
function balancesLine(balances) {
  return `${import_theme.theme.emoji.wallet} **Wallet** ${(0, import_format.formatNumber)(balances.wallet)}  \xB7  ${import_theme.theme.emoji.bank} **Bank** ${(0, import_format.formatNumber)(balances.bank)}`;
}
function amountPanel(action, balances, ownerId, origin = "command") {
  const label = LABELS[action];
  const available = action === "dep" ? balances.wallet : balances.bank;
  const parts = [
    (0, import_containers.text)(
      `## ${label.emoji} ${label.title}
` + (available > 0 ? `How much would you like to move from your ${label.source}?` : `You have nothing in your ${label.source} to move.`)
    ),
    (0, import_containers.text)(balancesLine(balances)),
    (0, import_containers.divider)(),
    (0, import_components.quickAmountRow)(import_economy.MONEY_PANEL_ID, moneyAction(action, origin), available, ownerId, import_format.formatNumber)
  ];
  if (origin === "balance") {
    parts.push(
      (0, import_components.row)(
        (0, import_components.button)({
          id: (0, import_button.customId)(import_economy.BALANCE_PANEL_ID, "refresh", ownerId),
          label: "Back",
          emoji: "\u2B05\uFE0F",
          style: import_discord.ButtonStyle.Secondary
        })
      )
    );
  }
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "economy", parts }));
}
function movedPanel(action, amount, balances) {
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      category: "economy",
      parts: [(0, import_containers.text)(`## \u2705 ${LABELS[action].done} ${(0, import_format.formatNumber)(amount)}`), (0, import_containers.text)(balancesLine(balances))]
    })
  );
}
function movedNote(action, amount) {
  return `${LABELS[action].done} **${(0, import_format.formatNumber)(amount)}**.`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  amountPanel,
  moneyAction,
  moneyTitle,
  movedNote,
  movedPanel,
  parseMoneyAction
});
//# sourceMappingURL=moneyPanel.util.js.map