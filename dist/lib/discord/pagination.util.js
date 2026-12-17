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
var pagination_util_exports = {};
__export(pagination_util_exports, {
  buildPage: () => buildPage,
  pageCount: () => pageCount,
  paginatedButton: () => paginatedButton
});
module.exports = __toCommonJS(pagination_util_exports);
var import_button = require("../../core/button.js");
var import_components = require("./components.util.js");
var import_embeds = require("./embeds.util.js");
function pageCount(total, pageSize) {
  return Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
}
function buildPage(options, page = 0) {
  const total = pageCount(options.items.length, options.pageSize);
  const current = Math.min(Math.max(0, page), total - 1);
  const start = current * options.pageSize;
  const slice = options.items.slice(start, start + options.pageSize);
  const rendered = (0, import_embeds.withPageFooter)(options.render(slice, current, total), current, total);
  const components = total > 1 ? [(0, import_components.navRow)(options.id, current, total, options.ownerId, options.key ?? "-")] : [];
  return { embeds: [rendered], components };
}
function paginatedButton(config) {
  return (0, import_button.defineButton)({
    id: config.id,
    ownerOnly: true,
    async run(interaction, context) {
      if (context.action !== "goto" || !interaction.isMessageComponent()) return;
      const [key = "-", rawPage = "0"] = context.args;
      const ownerId = context.args.at(-1) ?? interaction.user.id;
      const items = await config.resolve(key, {
        client: context.client,
        guildId: interaction.guildId,
        userId: ownerId
      });
      const page = buildPage(
        {
          items,
          pageSize: config.pageSize,
          id: config.id,
          ownerId,
          key,
          render: (pageItems, page2, total) => config.render(pageItems, page2, total)
        },
        Number.parseInt(rawPage, 10) || 0
      );
      await interaction.update({ embeds: page.embeds, components: page.components });
    }
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildPage,
  pageCount,
  paginatedButton
});
//# sourceMappingURL=pagination.util.js.map