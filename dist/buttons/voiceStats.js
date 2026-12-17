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
var voiceStats_exports = {};
__export(voiceStats_exports, {
  default: () => voiceStats_default,
  voiceStatsState: () => voiceStatsState
});
module.exports = __toCommonJS(voiceStats_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_voiceCounterRepository = require("../database/repositories/voiceCounterRepository.js");
var import_settings = require("../lib/settings/index.js");
async function voiceStatsState(guildId) {
  const settings = await (0, import_voiceCounterRepository.getVoiceCounter)(guildId);
  return { memberChannelId: settings?.memberChannelId ?? null, botChannelId: settings?.botChannelId ?? null };
}
var voiceStats_default = (0, import_settings.recordsSettings)(
  ["settings.voice-stats"],
  (0, import_button.defineButton)({
    id: import_settings.VOICESTATS_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      if (interaction.guild === null) return;
      if (!interaction.isMessageComponent()) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change the voice counters.");
      }
      const guild = interaction.guild;
      const ownerId = interaction.user.id;
      const state = await voiceStatsState(guild.id);
      const save = async (next, note) => {
        await (0, import_voiceCounterRepository.setVoiceCounter)(guild.id, { memberChannelId: next.memberChannelId, botChannelId: next.botChannelId });
        await interaction.update((0, import_settings.voiceStatsPanel)({ ...next, ...note !== void 0 ? { note } : {} }, ownerId));
        await (0, import_settings.syncVoiceCounters)(context.client, guild);
      };
      switch (context.action) {
        case "members": {
          if (!interaction.isChannelSelectMenu()) return;
          await save({ ...state, memberChannelId: interaction.values[0] ?? null });
          return;
        }
        case "bots": {
          if (!interaction.isChannelSelectMenu()) return;
          await save({ ...state, botChannelId: interaction.values[0] ?? null });
          return;
        }
        case "refresh": {
          await interaction.update((0, import_settings.voiceStatsPanel)({ ...state, note: "Counts updated." }, ownerId));
          await (0, import_settings.syncVoiceCounters)(context.client, guild);
          return;
        }
        case "off": {
          await save(
            { memberChannelId: null, botChannelId: null },
            "Counters removed. The channel names stay as they are."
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
  voiceStatsState
});
//# sourceMappingURL=voiceStats.js.map