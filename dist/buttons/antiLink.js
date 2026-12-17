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
var antiLink_exports = {};
__export(antiLink_exports, {
  antiLinkState: () => antiLinkState,
  default: () => antiLink_default
});
module.exports = __toCommonJS(antiLink_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_antiLinkRepository = require("../database/repositories/antiLinkRepository.js");
var import_format = require("../lib/format/index.js");
var import_moderation = require("../lib/moderation/index.js");
var import_settings = require("../lib/settings/index.js");
async function antiLinkState(guildId) {
  const settings = await (0, import_antiLinkRepository.getAntiLink)(guildId);
  const stored = settings?.bypassPermission ?? "";
  return {
    enabled: settings !== null,
    // A stored permission may be anything, and an unknown one would let nobody bypass.
    bypass: (0, import_moderation.isBypassPermission)(stored) ? stored : import_moderation.DEFAULT_BYPASS
  };
}
var antiLink_default = (0, import_settings.recordsSettings)(
  ["settings.anti-link"],
  (0, import_button.defineButton)({
    id: import_moderation.ANTILINK_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      if (interaction.guild === null) return;
      if (!interaction.isMessageComponent()) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change link removal.");
      }
      const guildId = interaction.guild.id;
      const ownerId = interaction.user.id;
      const state = await antiLinkState(guildId);
      const show = async (next, note) => {
        await interaction.update((0, import_moderation.antiLinkPanel)({ ...next, ...note !== void 0 ? { note } : {} }, ownerId));
      };
      switch (context.action) {
        case "toggle": {
          if (state.enabled) {
            await (0, import_antiLinkRepository.disableAntiLink)(guildId);
            await show({ ...state, enabled: false }, "Links are allowed again.");
            return;
          }
          await (0, import_antiLinkRepository.setAntiLink)(guildId, state.bypass);
          await show({ ...state, enabled: true }, "Links will be removed from now on.");
          return;
        }
        case "bypass": {
          if (!interaction.isStringSelectMenu()) return;
          if (!state.enabled) return;
          const [chosen] = interaction.values;
          if (chosen === void 0 || !(0, import_moderation.isBypassPermission)(chosen)) return;
          await (0, import_antiLinkRepository.setAntiLink)(guildId, chosen);
          await show({ ...state, bypass: chosen }, `${(0, import_format.humanisePermission)(chosen)} may still post links.`);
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
  antiLinkState
});
//# sourceMappingURL=antiLink.js.map