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
var idea_exports = {};
__export(idea_exports, {
  default: () => idea_default
});
module.exports = __toCommonJS(idea_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_checks = require("../core/checks.js");
var import_errors = require("../core/errors.js");
var import_ideaRepository = require("../database/repositories/ideaRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_ideas = require("../lib/ideas/index.js");
var import_shared = require("@testify/shared");
const DECISIONS = { accept: "accepted", decline: "declined", reopen: "open" };
var idea_default = (0, import_button.defineButton)({
  id: import_ideas.IDEA_ID,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null) return;
    const refused = await (0, import_checks.checkOpenControl)(
      context.client,
      { userId: interaction.user.id, guildId: guild.id },
      import_ideas.IDEA_COMMAND
    );
    if (refused !== null) throw new import_errors.UserFacingError((0, import_checks.refusalText)(refused));
    const [ideaId = ""] = context.args;
    const { action } = context;
    if ((action === "up" || action === "down") && interaction.isButton()) {
      const voted = await (0, import_ideaRepository.voteOnIdea)(guild.id, ideaId, interaction.user.id, action);
      if (voted === null) {
        const idea = await (0, import_ideaRepository.findIdea)(guild.id, ideaId);
        throw new import_errors.UserFacingError(idea === null ? "That idea has been deleted." : "Voting has closed on this idea.");
      }
      await interaction.update((0, import_ideas.ideaPost)(voted));
      return;
    }
    const status = DECISIONS[action.replace(/-save$/, "")];
    if (status === void 0) return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
      throw new import_errors.UserFacingError("Only staff with the Manage Server permission can decide on ideas.");
    }
    if (status !== "open" && interaction.isButton()) {
      await interaction.showModal(
        (0, import_discord2.modalForm)({
          id: import_ideas.IDEA_ID,
          action: `${action}-save`,
          args: [ideaId],
          title: status === "accepted" ? "Accept this idea" : "Decline this idea",
          fields: [
            {
              id: "reason",
              label: "Why (the author is told)",
              paragraph: true,
              required: false,
              maxLength: import_shared.IDEA_LIMITS.maxReason
            }
          ]
        })
      );
      return;
    }
    const reasonInput = interaction.isModalSubmit() ? interaction.fields.getTextInputValue("reason") : "";
    const parsed = import_shared.ideaDecision.safeParse({ status, reason: reasonInput });
    if (!parsed.success) throw new import_errors.UserFacingError("Keep the reason under 500 characters, without HTML.");
    if (interaction.isModalSubmit() && !interaction.isFromMessage()) return;
    await interaction.deferUpdate();
    await (0, import_ideas.decideOnIdea)(context.client, guild, ideaId, parsed.data, {
      id: interaction.user.id,
      name: interaction.user.username
    });
  }
});
//# sourceMappingURL=idea.js.map