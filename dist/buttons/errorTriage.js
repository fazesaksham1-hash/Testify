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
var errorTriage_exports = {};
__export(errorTriage_exports, {
  default: () => errorTriage_default
});
module.exports = __toCommonJS(errorTriage_exports);
var import_discord = require("discord.js");
var import_theme = require("../config/theme.js");
var import_button = require("../core/button.js");
var import_bot = require("../lib/bot/index.js");
const COLOURS = {
  pending: import_theme.theme.colours.warning,
  solved: import_theme.theme.colours.success,
  unsolved: import_theme.theme.colours.error
};
var errorTriage_default = (0, import_button.defineButton)({
  id: import_bot.ERROR_TRIAGE_ID,
  async run(interaction, context) {
    if (!interaction.isButton() || !(0, import_bot.isTriageState)(context.action)) return;
    const original = interaction.message.embeds[0];
    if (!original) return;
    const updated = import_discord.EmbedBuilder.from(original).setColor(COLOURS[context.action]).setFooter({ text: `Marked as ${context.action} by ${interaction.user.username}` });
    await interaction.update({ embeds: [updated], components: [(0, import_bot.triageRow)(context.action)] });
  }
});
//# sourceMappingURL=errorTriage.js.map