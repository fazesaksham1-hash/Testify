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
var helpPages_util_exports = {};
__export(helpPages_util_exports, {
  categoryControls: () => categoryControls,
  categoryMenu: () => categoryMenu,
  categoryPage: () => categoryPage,
  commandPage: () => commandPage,
  helpHome: () => helpHome,
  helpLinks: () => helpLinks,
  pagesOf: () => pagesOf,
  resolveCategory: () => resolveCategory,
  resolveSurface: () => resolveSurface
});
module.exports = __toCommonJS(helpPages_util_exports);
var import_discord = require("discord.js");
var import_categories = require("../../config/categories.js");
var import_theme = require("../../config/theme.js");
var import_brand = require("../../core/brand.js");
var import_button = require("../../core/button.js");
var import_command = require("../../core/command.js");
var import_dashboard = require("../bot/dashboard.util.js");
var import_projectLinks = require("../bot/projectLinks.util.js");
var import_components = require("../discord/components.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
var import_info = require("./info.constants.js");
const HELP_PAGE_SIZE = 6;
function visibleCommands(client) {
  return [...client.commands.values()].filter((command) => !import_categories.HIDDEN_CATEGORIES.includes(command.category));
}
function commandsInCategory(client, category) {
  return visibleCommands(client).filter((command) => command.category === category).sort((a, b) => a.name.localeCompare(b.name));
}
function populatedCategories(client) {
  const used = new Set(visibleCommands(client).map((command) => command.category));
  return import_categories.ALL_CATEGORIES.filter((category) => used.has(category));
}
function pagesOf(client, category) {
  const commands = commandsInCategory(client, category);
  const pages = [];
  for (let start = 0; start < commands.length; start += HELP_PAGE_SIZE) {
    pages.push(commands.slice(start, start + HELP_PAGE_SIZE));
  }
  return pages.length > 0 ? pages : [[]];
}
function usage(command, surface, prefix) {
  return surface === "slash" ? `/${command.name}` : `${prefix}${command.name}`;
}
function helpHome(client, surface, prefix) {
  const categories = populatedCategories(client);
  const visible = visibleCommands(client);
  const subcommands = visible.reduce((count, command) => count + (0, import_command.subcommandsOf)(command).length, 0);
  return (0, import_embeds.embed)({
    category: "info",
    title: `${(0, import_brand.botName)()} help centre`,
    description: [
      `Everything here works as a slash command **and** with the \`${prefix}\` prefix.`,
      "",
      "Pick a category from the menu below to browse."
    ].join("\n"),
    thumbnail: client.user?.displayAvatarURL(),
    fields: [
      {
        name: "\u{1F4CA} Commands",
        value: `> **${visible.length}** commands and **${subcommands}** subcommands across **${categories.length}** categories.`
      },
      {
        name: "\u{1F524} Prefix here",
        value: `> \`${prefix}\` \u2014 change it with \`/prefix set\`. Mentioning me works too.`
      },
      {
        name: "\u{1F4C2} Categories",
        value: `> ${categories.map((category) => `${(0, import_categories.categoryEmoji)(category)} **${(0, import_categories.categoryLabel)(category)}**`).join(" \u2022 ")}`
      },
      ...dashboardField(client),
      { name: "\u{1F4AC} Feedback", value: "> Use `/suggest` or `/bug-report` to tell me what to fix next." }
    ],
    footer: `Showing ${surface === "slash" ? "slash" : "prefix"} commands`
  });
}
function dashboardField(client) {
  const url = (0, import_dashboard.dashboardUrl)(client.env);
  if (url === null) return [];
  return [
    {
      name: "\u{1F5A5}\uFE0F Set it up in a browser",
      value: `> Everything below can be configured at ${url} \u2014 sign in with Discord and pick your server.`
    }
  ];
}
function categoryPage(client, category, page, surface, prefix) {
  const pages = pagesOf(client, category);
  const current = Math.min(Math.max(0, page), pages.length - 1);
  return (0, import_embeds.embed)({
    category,
    title: `${(0, import_categories.categoryEmoji)(category)} ${(0, import_categories.categoryLabel)(category)}`,
    description: `Here is everything under ${(0, import_categories.categoryLabel)(category).toLowerCase()}.`,
    fields: (pages[current] ?? []).map((command) => {
      const subs = (0, import_command.subcommandsOf)(command);
      const aliases = [...command.aliases ?? [], ...subs.flatMap((sub) => sub.aliases ?? [])];
      const lines = [`> ${command.description}`];
      if (subs.length > 0) {
        lines.push("", "**Subcommands**");
        for (const sub of subs.slice(0, 10)) {
          lines.push(`> \`${usage(command, surface, prefix)} ${sub.name}\` \u2014 ${sub.description}`);
        }
        if (subs.length > 10) lines.push(`> \u2026and ${subs.length - 10} more.`);
      }
      if (surface === "prefix" && aliases.length > 0) {
        lines.push("", `**Also** ${aliases.map((alias) => `\`${prefix}${alias}\``).join(", ")}`);
      }
      return { name: usage(command, surface, prefix), value: (0, import_format.truncate)(lines.join("\n"), 1e3), inline: false };
    }),
    footer: `${(0, import_categories.categoryLabel)(category)} \u2022 Page ${current + 1} of ${pages.length}`
  });
}
function commandPage(command, surface, prefix) {
  const subs = (0, import_command.subcommandsOf)(command);
  return (0, import_embeds.embed)({
    category: command.category,
    title: usage(command, surface, prefix),
    description: command.description,
    fields: [
      { name: "Category", value: (0, import_categories.categoryLabel)(command.category), inline: true },
      { name: "Usage", value: `\`/${command.name}\` or \`${prefix}${command.name}\``, inline: true },
      ...command.cooldown !== void 0 ? [{ name: "Cooldown", value: (0, import_format.formatDuration)(command.cooldown), inline: true }] : [],
      ...command.aliases?.length ? [{ name: "Aliases", value: command.aliases.map((alias) => `\`${prefix}${alias}\``).join(", ") }] : [],
      ...command.options?.length ? [
        {
          name: "Options",
          value: command.options.map((o) => `\`${o.name}\`${o.required === true ? " (required)" : ""} \u2014 ${o.description}`).join("\n")
        }
      ] : [],
      ...subs.length > 0 ? [
        {
          name: "Subcommands",
          value: (0, import_format.truncate)(subs.map((sub) => `\`${sub.name}\` \u2014 ${sub.description}`).join("\n"), 1e3)
        }
      ] : []
    ]
  });
}
function categoryMenu(client, surface, chosen, ownerId) {
  const options = [
    (0, import_components.option)({
      label: "Help centre",
      description: "Back to the front page.",
      value: import_info.HELP_HOME,
      emoji: "\u{1F4DA}",
      selected: chosen === null
    }),
    ...populatedCategories(client).map(
      (category) => (0, import_components.option)({
        label: (0, import_categories.categoryLabel)(category),
        description: `${String(commandsInCategory(client, category).length)} commands`,
        value: category,
        emoji: (0, import_categories.categoryEmoji)(category),
        selected: category === chosen
      })
    )
  ];
  return (0, import_components.selectRow)(
    (0, import_components.select)({ id: (0, import_button.customId)("help", "pick", surface, ownerId), placeholder: "\u{1F4DA} Choose a category", options })
  );
}
function categoryControls(category, page, totalPages, surface, ownerId) {
  const other = surface === "slash" ? "prefix" : "slash";
  return (0, import_components.row)(
    (0, import_components.button)({
      // The slot keeps Previous and Next apart when both clamp to the same page, as on a one-page category.
      id: (0, import_button.customId)("help", "page", surface, category, Math.max(0, page - 1), "prev", ownerId),
      emoji: import_theme.theme.emoji.previous,
      disabled: page <= 0
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)("help", "noop", surface, category, page, ownerId),
      label: `${page + 1} / ${totalPages}`,
      disabled: true
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)("help", "page", surface, category, Math.min(totalPages - 1, page + 1), "next", ownerId),
      emoji: import_theme.theme.emoji.next,
      disabled: page >= totalPages - 1
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)("help", "swap", other, category, page, ownerId),
      label: other === "slash" ? "Show slash" : "Show prefix",
      style: import_discord.ButtonStyle.Primary
    })
  );
}
function helpLinks() {
  return (0, import_components.row)(...(0, import_projectLinks.projectLinkButtons)());
}
function resolveCategory(value) {
  return (0, import_categories.isCategory)(value) ? value : null;
}
function resolveSurface(value) {
  return value === "prefix" ? "prefix" : "slash";
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  categoryControls,
  categoryMenu,
  categoryPage,
  commandPage,
  helpHome,
  helpLinks,
  pagesOf,
  resolveCategory,
  resolveSurface
});
//# sourceMappingURL=helpPages.util.js.map