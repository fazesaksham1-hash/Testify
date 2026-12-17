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
var tuning_exports = {};
__export(tuning_exports, {
  default: () => tuning_default
});
module.exports = __toCommonJS(tuning_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_tuningRepository = require("../database/repositories/tuningRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_economy = require("../lib/economy/index.js");
var import_format = require("../lib/format/index.js");
var import_shared = require("@testify/shared");
const pick = (list, value) => list.find((choice) => String(choice) === value);
var tuning_default = (0, import_button.defineButton)({
  id: import_economy.TUNING_PANEL_ID,
  ownerOnly: true,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null) return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
      throw new import_errors.UserFacingError("You need the Manage Server permission to change the economy and XP rates.");
    }
    const ownerId = interaction.user.id;
    const update = async (changes, note) => {
      if (!interaction.isMessageComponent() && !(interaction.isModalSubmit() && interaction.isFromMessage())) return;
      const tuning = await (0, import_tuningRepository.saveTuning)(guild.id, changes, ownerId);
      await interaction.update((0, import_economy.tuningPanel)(tuning, ownerId, note));
    };
    if (interaction.isStringSelectMenu()) {
      const value = interaction.values[0];
      if (context.action === "pay") {
        const payRate = pick(import_shared.TUNING_RATES, value);
        if (payRate !== void 0) await update({ payRate }, `Pay is now ${String(payRate)}% of the usual.`);
      } else if (context.action === "xp") {
        const xpRate = pick(import_shared.TUNING_RATES, value);
        if (xpRate !== void 0) await update({ xpRate }, `XP is now ${String(xpRate)}% of the usual.`);
      } else if (context.action === "cooldown") {
        const xpCooldownSeconds = pick(import_shared.XP_COOLDOWN_SECONDS, value);
        if (xpCooldownSeconds !== void 0) await update({ xpCooldownSeconds }, "The XP cooldown has changed.");
      }
      return;
    }
    if (context.action === "robbing" && interaction.isButton()) {
      const robbing = !(await (0, import_tuningRepository.getTuning)(guild.id)).robbing;
      await update({ robbing }, robbing ? "Robbing is on." : "Robbing is off.");
      return;
    }
    if (context.action === "wallet" && interaction.isButton()) {
      const current = await (0, import_tuningRepository.getTuning)(guild.id);
      await interaction.showModal(
        (0, import_discord2.modalForm)({
          id: import_economy.TUNING_PANEL_ID,
          action: "wallet-save",
          args: [ownerId],
          title: "Starting wallet",
          fields: [
            {
              id: "amount",
              label: `Between 0 and ${(0, import_format.formatNumber)(import_shared.TUNING_LIMITS.maxStartingWallet)}`,
              value: String(current.startingWallet),
              maxLength: 6
            }
          ]
        })
      );
      return;
    }
    if (context.action === "wallet-save" && interaction.isModalSubmit()) {
      const amount = Number(interaction.fields.getTextInputValue("amount").replace(/[,\s]/g, ""));
      if (!Number.isInteger(amount) || amount < 0 || amount > import_shared.TUNING_LIMITS.maxStartingWallet) {
        throw new import_errors.UserFacingError(
          `Give a whole number between 0 and ${(0, import_format.formatNumber)(import_shared.TUNING_LIMITS.maxStartingWallet)}.`
        );
      }
      await update({ startingWallet: amount }, `New accounts start with ${(0, import_format.formatNumber)(amount)}.`);
    }
  }
});
//# sourceMappingURL=tuning.js.map