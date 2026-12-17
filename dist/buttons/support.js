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
var support_exports = {};
__export(support_exports, {
  default: () => support_default
});
module.exports = __toCommonJS(support_exports);
var import_instance = require("../config/instance.js");
var import_button = require("../core/button.js");
var import_prefixRepository = require("../database/repositories/prefixRepository.js");
var import_bot = require("../lib/bot/index.js");
var import_support = require("../lib/support/index.js");
var support_default = (0, import_button.defineButton)({
  id: import_support.SUPPORT_PANEL_ID,
  ownerOnly: true,
  async run(interaction, context) {
    if (!interaction.isButton() || context.action !== "open") return;
    const [articleId = ""] = context.args;
    const prefix = interaction.guild === null ? (0, import_instance.instanceConfig)().defaultPrefix : await (0, import_prefixRepository.getPrefix)(interaction.guild.id);
    const help = (0, import_support.supportContext)(prefix);
    const desk = (0, import_support.supportDesk)(context.client);
    await interaction.update(
      (0, import_support.supportScreen)(
        { answer: desk.article(articleId, help), related: desk.relatedTo(articleId, help) },
        {
          bot: help.bot,
          ownerId: interaction.user.id,
          dashboard: (0, import_bot.dashboardUrl)(context.client.env),
          supportServer: (0, import_instance.instanceConfig)().supportServer
        }
      )
    );
  }
});
//# sourceMappingURL=support.js.map