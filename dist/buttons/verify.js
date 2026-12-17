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
var verify_exports = {};
__export(verify_exports, {
  default: () => verify_default
});
module.exports = __toCommonJS(verify_exports);
var import_discord = require("discord.js");
var import_strings = require("../config/strings.js");
var import_button = require("../core/button.js");
var import_checks = require("../core/checks.js");
var import_errors = require("../core/errors.js");
var import_verificationRepository = require("../database/repositories/verificationRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_roles = require("../lib/roles/index.js");
var verify_default = (0, import_button.defineButton)({
  id: "verify",
  async run(interaction, context) {
    const guild = interaction.guild;
    if (!guild) throw new import_errors.UserFacingError(import_strings.strings.generic.guildOnly);
    const refused = await (0, import_checks.checkOpenControl)(
      context.client,
      { userId: interaction.user.id, guildId: guild.id, locale: interaction.locale },
      "verify"
    );
    if (refused !== null) throw new import_errors.UserFacingError((0, import_checks.refusalText)(refused));
    const config = await (0, import_verificationRepository.getVerifyConfig)(guild.id);
    if (!config) throw new import_errors.UserFacingError("Verification is not set up in this server.");
    if (context.action === "start") {
      if (!interaction.isButton()) return;
      if (await (0, import_verificationRepository.isVerified)(guild.id, interaction.user.id)) {
        throw new import_errors.UserFacingError(import_strings.strings.verification.alreadyVerified);
      }
      const code = await (0, import_verificationRepository.issueCode)(guild.id, interaction.user.id);
      const modal = new import_discord.ModalBuilder().setCustomId((0, import_button.customId)("verify", "submit")).setTitle(`Verification code: ${code}`).addLabelComponents(
        new import_discord.LabelBuilder().setLabel("Type the code shown in the title").setTextInputComponent(
          new import_discord.TextInputBuilder().setCustomId("code").setStyle(import_discord.TextInputStyle.Short).setMinLength(6).setMaxLength(6).setRequired(true)
        )
      );
      await interaction.showModal(modal);
      return;
    }
    if (context.action !== "submit" || !interaction.isModalSubmit()) return;
    const pending = await (0, import_verificationRepository.getPendingCode)(guild.id, interaction.user.id);
    const supplied = interaction.fields.getTextInputValue("code").trim().toUpperCase();
    if (pending?.code !== supplied) throw new import_errors.UserFacingError(import_strings.strings.verification.wrongCode);
    const member = await guild.members.fetch(interaction.user.id).catch(() => null);
    if (!member) throw new import_errors.UserFacingError("I could not find you in this server.");
    const problem = (0, import_roles.pickProblem)(guild.roles.cache.get(config.roleId), guild);
    if (problem !== null) throw new import_errors.UserFacingError(`${problem} Ask the staff to choose another role for verifying.`);
    await member.roles.add(config.roleId, "Verification passed");
    await (0, import_verificationRepository.markVerified)(guild.id, interaction.user.id);
    await interaction.reply({
      embeds: [(0, import_discord2.successEmbed)(import_strings.strings.verification.success)],
      flags: import_discord.MessageFlags.Ephemeral
    });
  }
});
//# sourceMappingURL=verify.js.map