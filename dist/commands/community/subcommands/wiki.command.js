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
var wiki_command_exports = {};
__export(wiki_command_exports, {
  default: () => wiki_command_default
});
module.exports = __toCommonJS(wiki_command_exports);
var import_zod = require("zod");
var import_brand = require("../../../core/brand.js");
var import_command = require("../../../core/command.js");
var import_errors = require("../../../core/errors.js");
var import_discord = require("../../../lib/discord/index.js");
var import_format = require("../../../lib/format/index.js");
var import_infra = require("../../../lib/infra/index.js");
const summarySchema = import_zod.z.object({
  title: import_zod.z.string(),
  extract: import_zod.z.string().default(""),
  description: import_zod.z.string().optional(),
  content_urls: import_zod.z.object({ desktop: import_zod.z.object({ page: import_zod.z.string() }) }).optional(),
  thumbnail: import_zod.z.object({ source: import_zod.z.string() }).optional()
});
var wiki_command_default = (0, import_command.defineCommand)({
  name: "wiki",
  description: "Looks something up on Wikipedia.",
  category: "community",
  cooldown: 5e3,
  options: [{ name: "query", description: "What to look up.", type: "string", required: true }],
  async run(interaction) {
    await interaction.deferReply();
    const query = interaction.options.getString("query", true).trim();
    const slug = encodeURIComponent(query.replace(/\s+/g, "_"));
    const summary = await (0, import_infra.fetchJson)(
      "wikipedia",
      `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`,
      summarySchema,
      { headers: { "User-Agent": `${(0, import_brand.botName)()} Discord bot` } }
    ).catch((error) => {
      if (error instanceof import_errors.ServiceError && error.status === 404) return null;
      throw error;
    });
    if (!summary || summary.extract.length === 0) {
      throw new import_errors.UserFacingError(`Wikipedia has no article matching **${(0, import_format.escapeMarkdown)(query)}**.`);
    }
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "community",
          title: summary.title,
          description: (0, import_format.truncate)(summary.extract, 1500),
          ...summary.content_urls ? { url: summary.content_urls.desktop.page } : {},
          ...summary.thumbnail ? { thumbnail: summary.thumbnail.source } : {},
          footer: summary.description ?? "Wikipedia"
        })
      ]
    });
  }
});
//# sourceMappingURL=wiki.command.js.map