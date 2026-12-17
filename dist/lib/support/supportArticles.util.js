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
var supportArticles_util_exports = {};
__export(supportArticles_util_exports, {
  commandEntries: () => commandEntries,
  commandReference: () => commandReference,
  fillPlaceholders: () => fillPlaceholders,
  linkEntries: () => linkEntries,
  loadArticles: () => loadArticles,
  parseArticle: () => parseArticle
});
module.exports = __toCommonJS(supportArticles_util_exports);
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var import_discord = require("discord.js");
var import_zod = require("zod");
var import_categories = require("../../config/categories.js");
var import_language = require("../../core/language.js");
var import_paths = require("../../core/paths.js");
var import_format = require("../format/format.util.js");
var import_supportFacts = require("./supportFacts.util.js");
var import_shared = require("@testify/shared");
const FRONTMATTER = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
const listOf = (separator) => import_zod.z.string().max(1e3).default("").transform(
  (value) => value.split(separator).map((part) => part.trim()).filter((part) => part !== "")
);
const frontmatter = import_zod.z.object({
  id: import_zod.z.string().max(import_shared.SUPPORT_LIMITS.articleIdMax).regex(import_shared.SUPPORT_ARTICLE_ID),
  title: (0, import_shared.plainLine)(3, import_shared.SUPPORT_LIMITS.titleMax),
  topic: import_zod.z.string().refine(import_shared.isSupportTopic, "is not a topic"),
  keywords: listOf(","),
  questions: listOf("|"),
  commands: listOf(","),
  related: listOf(","),
  featured: import_zod.z.enum(["true", "false"]).default("false")
}).strict();
function parseArticle(file, source) {
  const match = FRONTMATTER.exec(source.replace(/\r\n/g, "\n"));
  if (match === null) return { ok: false, file, reason: "has no frontmatter" };
  const [, head = "", body = ""] = match;
  const fields = Object.fromEntries(
    head.split("\n").flatMap((line) => {
      const at = line.indexOf(":");
      return at === -1 ? [] : [[line.slice(0, at).trim(), line.slice(at + 1).trim()]];
    })
  );
  const parsed = frontmatter.safeParse(fields);
  if (!parsed.success) {
    return { ok: false, file, reason: parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ") };
  }
  if (`${parsed.data.id}.md` !== file) return { ok: false, file, reason: "id does not match the file name" };
  const text = body.trim();
  if (text === "" || text.length > import_shared.SUPPORT_LIMITS.bodyMax)
    return { ok: false, file, reason: "body is empty or too long" };
  const unknown = (0, import_supportFacts.unknownFacts)(text);
  if (unknown.length > 0) return { ok: false, file, reason: `names facts that do not exist: ${unknown.join(", ")}` };
  const { id, title, topic, keywords, questions, commands, related, featured } = parsed.data;
  return {
    ok: true,
    article: {
      entry: {
        id,
        title,
        topic,
        keywords,
        questions,
        body: text,
        featured: featured === "true",
        kind: "article",
        links: []
      },
      commands,
      related
    }
  };
}
function loadArticles(directory = (0, import_paths.assetPath)("support")) {
  return (0, import_node_fs.readdirSync)(directory).filter((file) => file.endsWith(".md")).sort().map((file) => parseArticle(file, (0, import_node_fs.readFileSync)((0, import_node_path.join)(directory, file), "utf8")));
}
function permissionList(permissions) {
  if (permissions === void 0 || permissions.length === 0) return [];
  return new import_discord.PermissionsBitField(permissions).toArray().map((name) => `**${(0, import_format.humanisePermission)(name)}**`);
}
function usage(path, options) {
  const parts = options.map((option) => option.required === true ? `<${option.name}>` : `[${option.name}]`);
  return `\`${[path, ...parts].join(" ")}\``;
}
function optionLine(option) {
  const choices = option.choices === void 0 || option.choices.length === 0 ? "" : ` One of ${(0, import_language.allOf)(
    "en",
    option.choices.map((choice) => `\`${choice.name}\``)
  )}.`;
  return `- **${option.name}**${option.required === true ? " (required)" : ""}: ${option.description}${choices}`;
}
function commandReference(command) {
  const subcommands = command.subcommands ?? [];
  const options = command.options ?? [];
  const lines = [command.description, "", "### How to use it"];
  if (subcommands.length === 0) {
    lines.push(usage(`/${command.name}`, options));
    if (options.length > 0) lines.push("", ...options.map(optionLine));
  } else {
    lines.push(
      ...subcommands.map((sub) => {
        const extra = permissionList(sub.permissions);
        const needs = extra.length === 0 ? "" : ` Needs ${(0, import_language.allOf)("en", extra)}.`;
        return `- ${usage(`/${command.name} ${sub.name}`, sub.options ?? [])}: ${sub.description}${needs}`;
      })
    );
  }
  const aliases = [...command.aliases ?? [], ...subcommands.flatMap((sub) => sub.aliases ?? [])];
  const alsoAs = aliases.length === 0 ? "" : `, or ${(0, import_language.allOf)(
    "en",
    aliases.map((alias) => `\`{prefix}${alias}\``)
  )}`;
  const notes = [`- Works as a prefix command too: \`{prefix}${command.name}\`${alsoAs}.`];
  const yours = permissionList(command.permissions);
  if (yours.length > 0) notes.push(`- You need ${(0, import_language.allOf)("en", yours)}.`);
  const bots = permissionList(command.botPermissions);
  if (bots.length > 0) notes.push(`- The bot needs ${(0, import_language.allOf)("en", bots)}.`);
  if (command.guildOnly === true) notes.push("- Only works in a server, not in direct messages.");
  if (command.cooldown !== void 0) notes.push(`- Wait ${(0, import_format.formatDurationLong)(command.cooldown)} between uses.`);
  lines.push(
    "",
    "### Good to know",
    ...notes,
    "",
    "> In the usage above, `<>` means required and `[]` means optional."
  );
  return lines.join("\n");
}
function commandEntries(commands) {
  return [...commands].filter((command) => command.ownerOnly !== true && !import_categories.HIDDEN_CATEGORIES.includes(command.category)).sort((left, right) => left.name.localeCompare(right.name)).map((command) => {
    const subcommands = command.subcommands ?? [];
    const aliases = [...command.aliases ?? [], ...subcommands.flatMap((sub) => sub.aliases ?? [])];
    return {
      id: `command-${command.name}`,
      title: `The /${command.name} command`,
      topic: "commands",
      keywords: [
        command.name,
        ...command.name.split("-"),
        command.category,
        ...aliases,
        ...subcommands.map((sub) => sub.name)
      ],
      questions: [command.description, ...subcommands.map((sub) => sub.description)],
      body: commandReference(command),
      featured: false,
      kind: "command",
      links: []
    };
  });
}
function linkEntries(articles, commands) {
  const known = /* @__PURE__ */ new Set([...articles.map((article) => article.entry.id), ...commands.map((entry) => entry.id)]);
  const guides = /* @__PURE__ */ new Map();
  const problems = [];
  const linked = articles.map(({ entry, commands: names, related }) => {
    const targets = [...names.map((name) => `command-${name}`), ...related];
    for (const target of targets) {
      if (!known.has(target)) problems.push({ article: entry.id, missing: target });
    }
    for (const name of names) guides.set(`command-${name}`, [...guides.get(`command-${name}`) ?? [], entry.id]);
    return {
      ...entry,
      links: [...related, ...names.map((name) => `command-${name}`)].filter((target) => known.has(target))
    };
  });
  return {
    entries: [...linked, ...commands.map((entry) => ({ ...entry, links: guides.get(entry.id) ?? [] }))],
    problems
  };
}
function fillPlaceholders(text, context) {
  return (0, import_supportFacts.fillFacts)(text).replaceAll("{bot}", () => context.bot).replaceAll("{prefix}", () => context.prefix).replaceAll("{repository}", () => context.repository);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  commandEntries,
  commandReference,
  fillPlaceholders,
  linkEntries,
  loadArticles,
  parseArticle
});
//# sourceMappingURL=supportArticles.util.js.map