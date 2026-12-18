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
var help_command_exports = {};
__export(help_command_exports, {
  default: () => help_command_default
});
module.exports = __toCommonJS(help_command_exports);
var import_instance = require("../../config/instance.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_prefixRepository = require("../../database/repositories/prefixRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_info = require("../../lib/info/index.js");
const PREMIUM_COMMANDS = /* @__PURE__ */ new Set([
  "audit-logging",
  "levelling",
  "rank",
  "raid-protection",
  "anti-raid",
  "automod"
]);
var help_command_default = (0, import_command.defineCommand)({
  name: "help",
  description: "Everything the bot can do, category by category.",
  category: "info",
  private: true,
  aliases: ["commands", "h"],
  options: [{ name: "query", description: "A command or category name.", type: "string", autocomplete: true }],
  async run(interaction, client) {
    const prefix = interaction.guild ? await (0, import_prefixRepository.getPrefix)(interaction.guild.id) : (0, import_instance.instanceConfig)().defaultPrefix;
    const query = interaction.options.getString("query")?.toLowerCase().trim();
    const surface = "slash";
    if (query !== void 0 && query !== "") {
      const alias = client.aliases.get(query)?.split(" ")[0];
      const command = client.commands.get(query) ?? client.commands.get(alias ?? "");
      if (command) {
        const pageEmbed = (0, import_info.commandPage)(command, surface, prefix);
        if (PREMIUM_COMMANDS.has(command.name)) {
          pageEmbed.setTitle(`\u{1F451} [PREMIUM] /${command.name}`);
        }
        await (0, import_discord.reply)(interaction, { embeds: [pageEmbed] });
        return;
      }
      const category = (0, import_info.resolveCategory)(query);
      const pages = category === null ? [] : (0, import_info.pagesOf)(client, category).filter((page) => page.length > 0);
      if (category !== null && pages.length > 0) {
        await (0, import_discord.reply)(interaction, {
          embeds: [(0, import_info.categoryPage)(client, category, 0, surface, prefix)],
          components: [
            (0, import_info.categoryMenu)(client, surface, category, interaction.user.id),
            (0, import_info.categoryControls)(category, 0, pages.length, surface, interaction.user.id)
          ]
        });
        return;
      }
      throw new import_errors.UserFacingError(`Nothing matches \`${query}\`. Run \`/help\` on its own to browse everything.`);
    }
    const homeEmbed = (0, import_info.helpHome)(client, surface, prefix);
    homeEmbed.addFields({
      name: "\u{1F451} Velox Premium Features",
      value: "\u2022 **`/audit-logging`** \u2014 Server activity & mod logs\n\u2022 **`/levelling` & `/rank`** \u2014 XP system & rank cards\n\u2022 **`/anti-raid` & `/automod`** \u2014 Raid & spam protection\n\u{1F449} Run **`/premium`** to unlock for **\u20B949/mo**!"
    });
    await (0, import_discord.reply)(interaction, {
      embeds: [homeEmbed],
      components: [(0, import_info.categoryMenu)(client, surface, null, interaction.user.id), (0, import_info.helpLinks)()]
    });
  },
  async autocomplete(interaction, client) {
    const query = interaction.options.getFocused().toLowerCase();
    const names = [...client.commands.keys()].filter((name) => name.includes(query)).slice(0, 25);
    await interaction.respond(
      names.map((name) => ({
        name: PREMIUM_COMMANDS.has(name) ? `\u{1F451} ${name} [PREMIUM]` : name,
        value: name
      }))
    );
  }
});
//# sourceMappingURL=help.command.js.map