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
var messageReport_exports = {};
__export(messageReport_exports, {
  default: () => messageReport_default
});
module.exports = __toCommonJS(messageReport_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_checks = require("../core/checks.js");
var import_discord2 = require("../lib/discord/index.js");
var import_modmail = require("../lib/modmail/index.js");
var messageReport_default = (0, import_button.defineButton)({
  id: import_modmail.REPORT_FORM_ID,
  ownerOnly: true,
  async run(interaction, { client, args }) {
    if (!interaction.isModalSubmit() || !interaction.inCachedGuild()) return;
    const [channelId, messageId] = args;
    if (channelId === void 0 || messageId === void 0) return;
    const refusal = await (0, import_checks.checkContextMenu)(client, interaction, import_modmail.REPORT_MENU);
    if (refusal !== null) {
      await interaction.reply({ embeds: [(0, import_discord2.refusalEmbed)(refusal)], flags: import_discord.MessageFlags.Ephemeral });
      return;
    }
    await (0, import_modmail.sendReport)(interaction.member, channelId, messageId, interaction.fields.getTextInputValue("reason").trim());
    await interaction.reply({
      embeds: [(0, import_discord2.successEmbed)("Thank you. The moderators have been sent the message and what you said about it.")],
      flags: import_discord.MessageFlags.Ephemeral
    });
  }
});
//# sourceMappingURL=messageReport.js.map