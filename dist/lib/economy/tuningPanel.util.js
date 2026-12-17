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
var tuningPanel_util_exports = {};
__export(tuningPanel_util_exports, {
  tuningPanel: () => tuningPanel
});
module.exports = __toCommonJS(tuningPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_economy = require("./economy.constants.js");
var import_format = require("../format/format.util.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_shared = require("@testify/shared");
function rateSelect(action, current, ownerId, describe) {
  return (0, import_components.row)(
    (0, import_components.select)({
      id: (0, import_button.customId)(import_economy.TUNING_PANEL_ID, action, ownerId),
      options: import_shared.TUNING_RATES.map(
        (rate) => (0, import_components.option)({ label: describe(rate), value: String(rate), selected: rate === current })
      )
    })
  );
}
function tuningPanel(tuning, ownerId, note) {
  return (0, import_settingsScreen.settingsScreen)({
    id: import_economy.TUNING_PANEL_ID,
    ownerId,
    category: "economy",
    title: "\u2699\uFE0F Economy and XP rates",
    status: "How this server's money and XP differ from the bot's own numbers.",
    ...note !== void 0 ? { note } : {},
    rows: [
      {
        label: "New accounts start with",
        value: (0, import_format.formatNumber)(tuning.startingWallet),
        action: { action: "wallet", label: "Change", style: import_discord.ButtonStyle.Secondary }
      },
      {
        label: "Robbing",
        value: tuning.robbing ? "On \u2014 members can `/rob` each other" : "Off",
        action: {
          action: "robbing",
          label: tuning.robbing ? "Turn off" : "Turn on",
          style: tuning.robbing ? import_discord.ButtonStyle.Danger : import_discord.ButtonStyle.Success
        }
      }
    ],
    pickers: [
      {
        label: "Pay",
        hint: "Scales /daily, /work and /beg.",
        control: rateSelect("pay", tuning.payRate, ownerId, (rate) => `${String(rate)}% of the usual pay`)
      },
      {
        label: "XP",
        hint: "Scales the XP each message earns, before any boost role.",
        control: rateSelect("xp", tuning.xpRate, ownerId, (rate) => `${String(rate)}% of the usual XP`)
      },
      {
        label: "XP cooldown",
        hint: "How long after one message the next can earn XP.",
        control: (0, import_components.row)(
          (0, import_components.select)({
            id: (0, import_button.customId)(import_economy.TUNING_PANEL_ID, "cooldown", ownerId),
            options: import_shared.XP_COOLDOWN_SECONDS.map(
              (seconds) => (0, import_components.option)({
                label: (0, import_format.formatDurationLong)(seconds * 1e3),
                value: String(seconds),
                selected: seconds === tuning.xpCooldownSeconds
              })
            )
          })
        )
      }
    ],
    footer: "A new starting amount applies to accounts opened from now on."
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  tuningPanel
});
//# sourceMappingURL=tuningPanel.util.js.map