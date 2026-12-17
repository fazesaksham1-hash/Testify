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
var verifySetup_exports = {};
__export(verifySetup_exports, {
  default: () => verifySetup_default
});
module.exports = __toCommonJS(verifySetup_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_language = require("../core/language.js");
var import_verificationRepository = require("../database/repositories/verificationRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_roles = require("../lib/roles/index.js");
var import_settings = require("../lib/settings/index.js");
async function currentConfig(guildId) {
  return (0, import_settings.normaliseVerify)(await (0, import_verificationRepository.getVerifyConfig)(guildId));
}
var verifySetup_default = (0, import_settings.recordsSettings)(
  ["verification.update"],
  (0, import_button.defineButton)({
    id: import_settings.VERIFY_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      if (interaction.guild === null) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change verification.");
      }
      const guild = interaction.guild;
      const ownerId = interaction.user.id;
      const config = await currentConfig(guild.id);
      const show = async (next, note) => {
        const state = {
          config: next,
          roleTooHigh: (0, import_settings.roleTooHigh)(guild, next.roleId),
          ...note !== void 0 ? { note } : {}
        };
        await (0, import_discord2.redrawPanel)(interaction, (0, import_settings.verifyPanel)(state, ownerId));
      };
      switch (context.action) {
        case "channel": {
          const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
          if (channelId === null) return;
          const messageId = channelId === config.channelId ? config.messageId : null;
          await (0, import_verificationRepository.saveVerifyConfig)(guild.id, { channelId, messageId, message: config.message });
          await show({ ...config, channelId, messageId });
          return;
        }
        case "role": {
          if (!interaction.isRoleSelectMenu()) return;
          const [roleId] = interaction.values;
          if (roleId === void 0) return;
          const member = await guild.members.fetch(ownerId).catch(() => null);
          if (member === null) throw new import_errors.UserFacingError("I could not find you in this server.");
          const problem = (0, import_roles.chooserProblem)(member, roleId, guild, import_roles.offerProblem);
          if (problem !== null) {
            await show(config, problem);
            return;
          }
          await (0, import_verificationRepository.saveVerifyConfig)(guild.id, { roleId, message: config.message });
          await show({ ...config, roleId });
          return;
        }
        case "edit": {
          if (!interaction.isMessageComponent()) return;
          await interaction.showModal(
            (0, import_discord2.modalForm)({
              id: import_settings.VERIFY_PANEL_ID,
              action: "save-message",
              args: [ownerId],
              title: "What the panel says",
              fields: [
                { id: "message", label: "Shown above the Verify button", paragraph: true, value: config.message }
              ]
            })
          );
          return;
        }
        case "save-message": {
          if (!interaction.isModalSubmit()) return;
          const message = interaction.fields.getTextInputValue("message").trim();
          if (message.length === 0) throw new import_errors.UserFacingError("The panel needs something to say.");
          await (0, import_verificationRepository.saveVerifyConfig)(guild.id, { message });
          const next = { ...config, message };
          if (next.messageId !== null && (0, import_settings.isReady)(next)) {
            await (0, import_settings.publishVerifyPanel)(guild, next, (0, import_language.readerLanguage)(interaction));
          }
          await show(next, "Wording updated.");
          return;
        }
        case "post": {
          if (!(0, import_settings.isReady)(config)) throw new import_errors.UserFacingError("Pick a channel and a role first.");
          const messageId = await (0, import_settings.publishVerifyPanel)(guild, config, (0, import_language.readerLanguage)(interaction));
          await (0, import_verificationRepository.saveVerifyConfig)(guild.id, { messageId });
          await show({ ...config, messageId }, "Panel posted. Members can verify now.");
          return;
        }
        case "off": {
          await (0, import_verificationRepository.deleteVerifyConfig)(guild.id);
          await show(await currentConfig(guild.id), "Verification is off. The posted panel no longer works.");
          return;
        }
        default:
          return;
      }
    }
  })
);
//# sourceMappingURL=verifySetup.js.map