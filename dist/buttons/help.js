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
var help_exports = {};
__export(help_exports, {
  default: () => help_default
});
module.exports = __toCommonJS(help_exports);
var import_instance = require("../config/instance.js");
var import_button = require("../core/button.js");
var import_prefixRepository = require("../database/repositories/prefixRepository.js");
var import_info = require("../lib/info/index.js");
var help_default = (0, import_button.defineButton)({
  id: "help",
  ownerOnly: true,
  async run(interaction, context) {
    const { client, action, args } = context;
    const prefix = interaction.guildId === null ? (0, import_instance.instanceConfig)().defaultPrefix : await (0, import_prefixRepository.getPrefix)(interaction.guildId);
    const ownerId = args.at(-1) ?? interaction.user.id;
    if (action === "noop") return;
    if (action === "pick" && interaction.isStringSelectMenu()) {
      const surface = (0, import_info.resolveSurface)(args[0]);
      const chosen = interaction.values[0] ?? import_info.HELP_HOME;
      if (chosen === import_info.HELP_HOME) {
        await interaction.update({
          embeds: [(0, import_info.helpHome)(client, surface, prefix)],
          components: [(0, import_info.categoryMenu)(client, surface, null, ownerId), (0, import_info.helpLinks)()]
        });
        return;
      }
      const category = (0, import_info.resolveCategory)(chosen);
      if (!category) return;
      await interaction.update({
        embeds: [(0, import_info.categoryPage)(client, category, 0, surface, prefix)],
        components: [
          (0, import_info.categoryMenu)(client, surface, category, ownerId),
          (0, import_info.categoryControls)(category, 0, (0, import_info.pagesOf)(client, category).length, surface, ownerId)
        ]
      });
      return;
    }
    if ((action === "page" || action === "swap") && interaction.isButton()) {
      const surface = (0, import_info.resolveSurface)(args[0]);
      const category = (0, import_info.resolveCategory)(args[1] ?? "");
      if (!category) return;
      const pages = (0, import_info.pagesOf)(client, category);
      const page = Math.min(Math.max(0, Number.parseInt(args[2] ?? "0", 10) || 0), pages.length - 1);
      await interaction.update({
        embeds: [(0, import_info.categoryPage)(client, category, page, surface, prefix)],
        components: [
          (0, import_info.categoryMenu)(client, surface, category, ownerId),
          (0, import_info.categoryControls)(category, page, pages.length, surface, ownerId)
        ]
      });
    }
  }
});
//# sourceMappingURL=help.js.map