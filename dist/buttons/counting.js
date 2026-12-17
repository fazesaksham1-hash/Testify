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
var counting_exports = {};
__export(counting_exports, {
  countingState: () => countingState,
  default: () => counting_default
});
module.exports = __toCommonJS(counting_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_countingRepository = require("../database/repositories/countingRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_format = require("../lib/format/index.js");
var import_settings = require("../lib/settings/index.js");
async function countingState(guildId) {
  const settings = await (0, import_countingRepository.getCounting)(guildId);
  return {
    channelId: settings?.channelId ?? null,
    count: settings?.count ?? 0,
    goal: settings?.maxCount ?? import_settings.COUNTING_LIMITS.maxGoal
  };
}
var counting_default = (0, import_settings.recordsSettings)(
  ["settings.counting"],
  (0, import_button.defineButton)({
    id: import_settings.COUNTING_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      if (interaction.guild === null) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change counting.");
      }
      const guild = interaction.guild;
      const ownerId = interaction.user.id;
      const state = await countingState(guild.id);
      const show = async (next, note) => {
        await (0, import_discord2.redrawPanel)(interaction, (0, import_settings.countingPanel)({ ...next, ...note !== void 0 ? { note } : {} }, ownerId));
      };
      switch (context.action) {
        case "channel": {
          const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
          if (channelId === null) return;
          await (0, import_countingRepository.setCounting)(guild.id, channelId, state.goal);
          await show({ ...state, channelId }, state.channelId === null ? "Counting starts at **1**." : void 0);
          return;
        }
        case "reset": {
          if (state.channelId === null) return;
          await (0, import_countingRepository.resetCount)(guild.id);
          await show({ ...state, count: 0 }, "Back to **1**.");
          return;
        }
        case "goal": {
          if (!interaction.isMessageComponent()) return;
          if (state.channelId === null) return;
          await interaction.showModal(
            (0, import_discord2.modalForm)({
              id: import_settings.COUNTING_PANEL_ID,
              action: "save-goal",
              args: [ownerId],
              title: "Counting goal",
              fields: [
                {
                  id: "goal",
                  label: `Between ${import_settings.COUNTING_LIMITS.minGoal} and ${import_settings.COUNTING_LIMITS.maxGoal}`,
                  value: String(state.goal)
                }
              ]
            })
          );
          return;
        }
        case "save-goal": {
          if (!interaction.isModalSubmit()) return;
          if (state.channelId === null) return;
          const parsed = (0, import_settings.parseWholeNumber)(interaction.fields.getTextInputValue("goal"), "Goal", {
            min: import_settings.COUNTING_LIMITS.minGoal,
            max: import_settings.COUNTING_LIMITS.maxGoal
          });
          if (!parsed.ok) throw new import_errors.UserFacingError(parsed.reason);
          await (0, import_countingRepository.setCounting)(guild.id, state.channelId, parsed.value);
          await show({ ...state, goal: parsed.value }, `Counting up to **${(0, import_format.formatNumber)(parsed.value)}**.`);
          return;
        }
        case "off": {
          await (0, import_countingRepository.disableCounting)(guild.id);
          await show({ channelId: null, count: 0, goal: import_settings.COUNTING_LIMITS.maxGoal }, "Counting is off.");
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
  countingState
});
//# sourceMappingURL=counting.js.map