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
var autoResponder_exports = {};
__export(autoResponder_exports, {
  default: () => autoResponder_default
});
module.exports = __toCommonJS(autoResponder_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_autoResponders = require("../lib/autoResponders/index.js");
var import_discord2 = require("../lib/discord/index.js");
var import_shared = require("@testify/shared");
function responderForm(action, args, responder) {
  return (0, import_discord2.modalForm)({
    id: import_autoResponders.AUTO_RESPONDER_PANEL_ID,
    action,
    args,
    title: responder === void 0 ? "New auto-responder" : "Auto-responder",
    fields: [
      {
        id: "trigger",
        label: "The words it answers",
        maxLength: import_shared.AUTO_RESPONDER_LIMITS.maxTrigger,
        placeholder: "how do i get roles",
        value: responder?.trigger ?? ""
      },
      {
        id: "reply",
        label: "What it replies",
        paragraph: true,
        maxLength: import_shared.AUTO_RESPONDER_LIMITS.maxReply,
        placeholder: "Pick them in #roles.",
        value: responder?.reply ?? ""
      }
    ]
  });
}
function typed(interaction) {
  if (!interaction.isModalSubmit()) throw new import_errors.UserFacingError("Open the form again and fill it in.");
  return {
    trigger: interaction.fields.getTextInputValue("trigger"),
    reply: interaction.fields.getTextInputValue("reply")
  };
}
var autoResponder_default = (0, import_button.defineButton)({
  id: import_autoResponders.AUTO_RESPONDER_PANEL_ID,
  ownerOnly: true,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null) return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
      throw new import_errors.UserFacingError("You need the Manage Server permission to change auto-responders.");
    }
    const ownerId = interaction.user.id;
    const [id = ""] = context.args;
    const hub = async (note) => (0, import_discord2.redrawPanel)(interaction, (0, import_autoResponders.autoResponderHub)((await (0, import_autoResponders.readAutoResponders)(guild.id)).responders, ownerId, note));
    switch (context.action) {
      case "new":
        if (interaction.isButton()) await interaction.showModal(responderForm("create", [ownerId]));
        return;
      case "create": {
        const responder = await (0, import_autoResponders.addAutoResponder)(guild.id, { ...typed(interaction), match: "word" }, ownerId);
        await (0, import_discord2.redrawPanel)(
          interaction,
          (0, import_autoResponders.autoResponderEditor)({ responder, note: "Added. It answers from now on." }, ownerId)
        );
        return;
      }
      case "open": {
        if (!interaction.isStringSelectMenu()) return;
        const responder = await (0, import_autoResponders.readAutoResponder)(guild.id, interaction.values[0] ?? "");
        await (0, import_discord2.redrawPanel)(interaction, (0, import_autoResponders.autoResponderEditor)({ responder }, ownerId));
        return;
      }
      case "edit":
        if (interaction.isButton()) {
          await interaction.showModal(responderForm("save", [id, ownerId], await (0, import_autoResponders.readAutoResponder)(guild.id, id)));
        }
        return;
      case "save": {
        const current = await (0, import_autoResponders.readAutoResponder)(guild.id, id);
        const responder = await (0, import_autoResponders.editAutoResponder)(
          guild.id,
          id,
          { ...typed(interaction), match: current.match },
          ownerId
        );
        await (0, import_discord2.redrawPanel)(interaction, (0, import_autoResponders.autoResponderEditor)({ responder, note: "Saved." }, ownerId));
        return;
      }
      case "match": {
        const current = await (0, import_autoResponders.readAutoResponder)(guild.id, id);
        const responder = await (0, import_autoResponders.editAutoResponder)(
          guild.id,
          id,
          { ...current, match: (0, import_autoResponders.nextMatch)(current.match) },
          ownerId
        );
        await (0, import_discord2.redrawPanel)(interaction, (0, import_autoResponders.autoResponderEditor)({ responder }, ownerId));
        return;
      }
      case "delete":
      case "delete-no":
        await (0, import_discord2.redrawPanel)(
          interaction,
          (0, import_autoResponders.autoResponderEditor)(
            { responder: await (0, import_autoResponders.readAutoResponder)(guild.id, id), confirmingDelete: context.action === "delete" },
            ownerId
          )
        );
        return;
      case "delete-yes":
        await (0, import_autoResponders.removeAutoResponder)(guild.id, id);
        await hub("Deleted. It no longer answers.");
        return;
      case "hub":
        await hub();
        return;
    }
  }
});
//# sourceMappingURL=autoResponder.js.map