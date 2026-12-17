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
var money_exports = {};
__export(money_exports, {
  default: () => money_default
});
module.exports = __toCommonJS(money_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_economyRepository = require("../database/repositories/economyRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_economy = require("../lib/economy/index.js");
var import_format = require("../lib/format/index.js");
async function move(action, guildId, userId, amount) {
  if (amount <= 0) throw new import_errors.UserFacingError("That works out to nothing.");
  const updated = action === "dep" ? await (0, import_economyRepository.deposit)(guildId, userId, amount) : await (0, import_economyRepository.withdraw)(guildId, userId, amount);
  if (!updated) {
    throw new import_errors.UserFacingError(
      `You do not have ${(0, import_format.formatNumber)(amount)} in your ${action === "dep" ? "wallet" : "bank"}.`
    );
  }
  return updated;
}
var money_default = (0, import_button.defineButton)({
  id: import_economy.MONEY_PANEL_ID,
  ownerOnly: true,
  async run(interaction, context) {
    if (interaction.guild === null) return;
    const guildId = interaction.guild.id;
    const userId = interaction.user.id;
    const parsed = (0, import_economy.parseMoneyAction)(context.action);
    if (parsed === null) return;
    const { action, origin } = parsed;
    if (interaction.isButton() && parsed.step === "custom") {
      await interaction.showModal(
        (0, import_discord2.modalForm)({
          id: import_economy.MONEY_PANEL_ID,
          action: `${(0, import_economy.moneyAction)(action, origin)}-save`,
          title: `${(0, import_economy.moneyTitle)(action)} an amount`,
          fields: [{ id: "amount", label: "How much?", placeholder: "e.g. 250" }]
        })
      );
      return;
    }
    const raw = interaction.isModalSubmit() ? interaction.fields.getTextInputValue("amount").trim().replace(/[,_\s]/g, "") : context.args[0] ?? "";
    const amount = Number(raw);
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new import_errors.UserFacingError("Enter a positive whole number.");
    }
    const updated = await move(action, guildId, userId, amount);
    if (interaction.isModalSubmit() && !interaction.isFromMessage()) {
      await interaction.reply({
        ...(0, import_economy.movedPanel)(action, amount, updated),
        flags: import_discord.MessageFlags.IsComponentsV2 | import_discord.MessageFlags.Ephemeral
      });
      return;
    }
    if (origin === "balance") {
      const account = await (0, import_economyRepository.requireAccount)(guildId, userId);
      await interaction.update(
        (0, import_economy.balancePanel)(
          {
            wallet: account.wallet,
            bank: account.bank,
            username: interaction.user.username,
            avatarUrl: interaction.user.displayAvatarURL(),
            own: true,
            dailyReady: (0, import_economy.dailyReady)(account.lastDaily),
            note: (0, import_economy.movedNote)(action, amount)
          },
          userId
        )
      );
      return;
    }
    await interaction.update((0, import_economy.movedPanel)(action, amount, updated));
  }
});
//# sourceMappingURL=money.js.map