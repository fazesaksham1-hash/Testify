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
var warnLadder_exports = {};
__export(warnLadder_exports, {
  default: () => warnLadder_default
});
module.exports = __toCommonJS(warnLadder_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_moderation = require("../lib/moderation/index.js");
var import_shared = require("@testify/shared");
const STALE = "That step has changed since this panel was drawn. Open it again with `/warn punishments`.";
var warnLadder_default = (0, import_button.defineButton)({
  id: import_moderation.WARN_LADDER_ID,
  ownerOnly: true,
  async run(interaction, { action, args }) {
    const guild = interaction.guild;
    if (guild === null || !interaction.isMessageComponent()) return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
      throw new import_errors.UserFacingError("You need the Manage Server permission to change warning punishments.");
    }
    const { steps } = await (0, import_moderation.readWarnLadder)(guild.id);
    let next;
    let note;
    if (action === "expiry") {
      if (!interaction.isStringSelectMenu()) return;
      const value = interaction.values[0] ?? "";
      const days = value === "never" ? null : (0, import_shared.expiryOf)(Number(value));
      if (value !== "never" && days === null) throw new import_errors.UserFacingError(STALE);
      const saved2 = await (0, import_moderation.writeWarnLadder)(guild.id, steps, interaction.user.id, days);
      await interaction.update((0, import_moderation.warnLadderPanel)(saved2, interaction.user.id, `${(0, import_moderation.expiryLabel)(days)}.`));
      return;
    }
    if (action === "set") {
      if (!interaction.isStringSelectMenu()) return;
      const index = Number(args[0]);
      const step = (0, import_shared.stepFromValue)(interaction.values[0] ?? "");
      if (step === null || !Number.isInteger(index) || index < 0 || index >= steps.length) {
        throw new import_errors.UserFacingError(STALE);
      }
      next = steps.map((current, at) => at === index ? step : current);
      note = `Warning ${String(index + 1)} now means: ${(0, import_moderation.stepLabel)(step)}.`;
    } else if (action === "add") {
      if (steps.length >= import_shared.WARN_LIMITS.maxSteps) {
        throw new import_errors.UserFacingError(`A server can set up to ${String(import_shared.WARN_LIMITS.maxSteps)} steps.`);
      }
      next = [...steps, { action: "warn" }];
      note = `Added warning ${String(next.length)}. Pick what it does from its menu.`;
    } else if (action === "pop") {
      if (steps.length === 0) throw new import_errors.UserFacingError(STALE);
      next = steps.slice(0, -1);
      note = `Removed warning ${String(steps.length)}.`;
    } else {
      return;
    }
    const saved = await (0, import_moderation.writeWarnLadder)(guild.id, next, interaction.user.id);
    await interaction.update((0, import_moderation.warnLadderPanel)(saved, interaction.user.id, note));
  }
});
//# sourceMappingURL=warnLadder.js.map