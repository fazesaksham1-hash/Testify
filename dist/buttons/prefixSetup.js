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
var prefixSetup_exports = {};
__export(prefixSetup_exports, {
  default: () => prefixSetup_default,
  prefixState: () => prefixState
});
module.exports = __toCommonJS(prefixSetup_exports);
var import_discord = require("discord.js");
var import_instance = require("../config/instance.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_prefixRepository = require("../database/repositories/prefixRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_settings = require("../lib/settings/index.js");
async function prefixState(guildId) {
  return (0, import_prefixRepository.getPrefixConfig)(guildId);
}
var prefixSetup_default = (0, import_settings.recordsSettings)(
  ["settings.prefix"],
  (0, import_button.defineButton)({
    id: import_settings.PREFIX_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      if (interaction.guild === null) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change the prefix.");
      }
      const guildId = interaction.guild.id;
      const ownerId = interaction.user.id;
      const state = await prefixState(guildId);
      const show = async (next, note) => {
        await (0, import_discord2.redrawPanel)(interaction, (0, import_settings.prefixPanel)({ ...next, ...note !== void 0 ? { note } : {} }, ownerId));
      };
      switch (context.action) {
        case "edit": {
          if (!interaction.isMessageComponent()) return;
          await interaction.showModal(
            (0, import_discord2.modalForm)({
              id: import_settings.PREFIX_PANEL_ID,
              action: "save",
              args: [ownerId],
              title: "Text command prefix",
              fields: [
                {
                  id: "prefix",
                  label: `Up to ${import_settings.PREFIX_LIMITS.maxLength} characters, no spaces`,
                  value: state.prefix,
                  maxLength: import_settings.PREFIX_LIMITS.maxLength
                }
              ]
            })
          );
          return;
        }
        case "save": {
          if (!interaction.isModalSubmit()) return;
          const parsed = (0, import_settings.checkPrefix)(interaction.fields.getTextInputValue("prefix"));
          if (!parsed.ok) throw new import_errors.UserFacingError(parsed.reason);
          await (0, import_prefixRepository.setPrefix)(guildId, parsed.value);
          await show({ ...state, prefix: parsed.value }, `Commands now start with \`${parsed.value}\`.`);
          return;
        }
        case "toggle": {
          const isEnabled = !state.isEnabled;
          await (0, import_prefixRepository.setPrefixEnabled)(guildId, isEnabled);
          await show({ ...state, isEnabled }, isEnabled ? void 0 : "Only slash commands work now.");
          return;
        }
        case "reset": {
          await (0, import_prefixRepository.setPrefix)(guildId, (0, import_instance.instanceConfig)().defaultPrefix);
          await show(
            { ...state, prefix: (0, import_instance.instanceConfig)().defaultPrefix },
            `Back to \`${(0, import_instance.instanceConfig)().defaultPrefix}\`.`
          );
          return;
        }
        default:
          return;
      }
    }
  })
);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  prefixState
});
//# sourceMappingURL=prefixSetup.js.map