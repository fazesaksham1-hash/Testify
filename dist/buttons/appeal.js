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
var appeal_exports = {};
__export(appeal_exports, {
  default: () => appeal_default
});
module.exports = __toCommonJS(appeal_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_checks = require("../core/checks.js");
var import_errors = require("../core/errors.js");
var import_appeals = require("../lib/appeals/index.js");
var import_discord2 = require("../lib/discord/index.js");
var import_shared = require("@testify/shared");
const DECISIONS = { accept: "accepted", refuse: "refused" };
var appeal_default = (0, import_button.defineButton)({
  id: import_appeals.APPEAL_ID,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null) return;
    const refused = await (0, import_checks.checkOpenControl)(
      context.client,
      { userId: interaction.user.id, guildId: guild.id },
      import_appeals.APPEAL_COMMAND
    );
    if (refused !== null) throw new import_errors.UserFacingError((0, import_checks.refusalText)(refused));
    const [appealId = ""] = context.args;
    const action = context.action.replace(/-save$/, "");
    if (action !== "accept" && action !== "refuse") return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.BanMembers) !== true) {
      throw new import_errors.UserFacingError("Only staff with the Ban Members permission can decide on appeals.");
    }
    if (interaction.isButton()) {
      await interaction.showModal(
        (0, import_discord2.modalForm)({
          id: import_appeals.APPEAL_ID,
          action: `${action}-save`,
          args: [appealId],
          title: action === "accept" ? "Accept and lift the ban" : "Refuse this appeal",
          fields: [
            {
              id: "reason",
              label: action === "accept" ? "Anything to tell them (optional)" : "Why (they are told)",
              paragraph: true,
              required: action === "refuse",
              maxLength: import_shared.APPEAL_LIMITS.maxReason
            }
          ]
        })
      );
      return;
    }
    if (!interaction.isModalSubmit() || !interaction.isFromMessage()) return;
    const parsed = import_shared.appealDecision.safeParse({
      status: DECISIONS[action],
      reason: interaction.fields.getTextInputValue("reason")
    });
    if (!parsed.success) throw new import_errors.UserFacingError("Give a reason under 500 characters, without HTML.");
    await interaction.deferUpdate();
    await (0, import_appeals.decideOnAppeal)(context.client, guild, appealId, parsed.data, interaction.user);
  }
});
//# sourceMappingURL=appeal.js.map