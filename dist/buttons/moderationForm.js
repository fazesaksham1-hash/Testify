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
var moderationForm_exports = {};
__export(moderationForm_exports, {
  default: () => moderationForm_default
});
module.exports = __toCommonJS(moderationForm_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_checks = require("../core/checks.js");
var import_errors = require("../core/errors.js");
var import_discord2 = require("../lib/discord/index.js");
var import_moderation = require("../lib/moderation/index.js");
var moderationForm_default = (0, import_button.defineButton)({
  id: import_moderation.MODERATION_FORM_ID,
  ownerOnly: true,
  async run(interaction, { client, action, args }) {
    if (!interaction.isModalSubmit() || !interaction.inCachedGuild()) return;
    const [targetId] = args;
    if (targetId === void 0 || action !== "warn" && action !== "timeout") return;
    const refusal = await (0, import_checks.checkContextMenu)(client, interaction, action === "warn" ? import_moderation.WARN_MENU : import_moderation.TIMEOUT_MENU);
    if (refusal !== null) {
      await interaction.reply({ embeds: [(0, import_discord2.refusalEmbed)(refusal)], flags: import_discord.MessageFlags.Ephemeral });
      return;
    }
    const target = await client.users.fetch(targetId).catch(() => null);
    if (target === null) throw new import_errors.UserFacingError("Discord no longer knows that account.");
    const reason = interaction.fields.getTextInputValue("reason").trim();
    const answer = action === "warn" ? await (0, import_moderation.warnFromMenu)(interaction.member, target, reason) : await (0, import_moderation.timeoutFromMenu)(
      interaction.member,
      target,
      interaction.fields.getTextInputValue("duration").trim(),
      reason
    );
    await interaction.reply({ embeds: [answer], flags: import_discord.MessageFlags.Ephemeral });
  }
});
//# sourceMappingURL=moderationForm.js.map