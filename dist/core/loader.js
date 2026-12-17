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
var loader_exports = {};
__export(loader_exports, {
  MAX_COMMANDS: () => MAX_COMMANDS,
  loadEverything: () => loadEverything,
  publishCommands: () => publishCommands,
  publishScope: () => publishScope
});
module.exports = __toCommonJS(loader_exports);
var import_node_path = require("node:path");
var import_discord = require("discord.js");
var import_glob = require("glob");
var import_categories = require("../config/categories.js");
var import_command = require("./command.js");
var import_commandLocales = require("./commandLocales.js");
var import_contextMenu = require("./contextMenu.js");
var import_errors = require("./errors.js");
var import_message = require("./message.js");
var import_shared = require("@testify/shared");
const ROOT = (0, import_node_path.resolve)(__dirname, "..");
function find(pattern) {
  return (0, import_glob.globSync)(pattern, {
    cwd: ROOT,
    absolute: true,
    nodir: true,
    ignore: ["**/*.d.ts", "**/*.map", "**/*.test.*"]
  }).sort();
}
function importFile(file) {
  const loaded = require(file);
  if (typeof loaded === "object" && loaded !== null && "default" in loaded) {
    return loaded.default;
  }
  return loaded;
}
function fail(file, problem) {
  throw new Error(`${file}
  ${problem}`);
}
function isObject(value) {
  return typeof value === "object" && value !== null;
}
function loadEverything(client, off = /* @__PURE__ */ new Set()) {
  const counts = {
    commands: loadCommands(client, off),
    buttons: loadButtons(client, off),
    menus: loadContextMenus(client, off),
    messageHandlers: loadMessageHandlers(client, off),
    events: loadEvents(client, off)
  };
  client.loaded = counts;
  return counts;
}
function withoutOffParts(command, off) {
  if ((0, import_shared.partIsOff)(off, "commands", command.name)) return null;
  const subcommands = (0, import_command.subcommandsOf)(command);
  const kept = subcommands.filter((sub) => !(0, import_shared.partIsOff)(off, "commands", `${command.name} ${sub.name}`));
  if (kept.length === subcommands.length) return command;
  if (kept.length === 0) return null;
  return { ...command, subcommands: kept };
}
function loadCommands(client, off) {
  for (const file of find("commands/*/*.command.{js,ts}")) {
    const command = importFile(file);
    if (!isObject(command)) fail(file, "should `export default defineCommand({ \u2026 })`");
    if (typeof command.name !== "string" || !command.name) fail(file, "is missing `name`");
    if (typeof command.description !== "string" || !command.description) fail(file, "is missing `description`");
    if (typeof command.category !== "string" || !(0, import_categories.isCategory)(command.category)) {
      fail(file, `has an unknown category: ${String(command.category)}`);
    }
    if (typeof command.run !== "function" && !Array.isArray(command.subcommands)) {
      fail(file, "needs either `run` or `subcommands`");
    }
    if (client.commands.has(command.name)) fail(file, `uses the command name "${command.name}" twice`);
    if (client.aliases.has(command.name)) fail(file, `uses the command name "${command.name}", which is an alias`);
    const loadedCommand = withoutOffParts(command, off);
    if (loadedCommand === null) continue;
    client.commands.set(loadedCommand.name, loadedCommand);
    const named = [
      ...(loadedCommand.aliases ?? []).map((alias) => [alias, loadedCommand.name]),
      // Only aliases a subcommand asks for; registering every subcommand name would collide.
      ...(0, import_command.subcommandsOf)(loadedCommand).flatMap(
        (sub) => (sub.aliases ?? []).map((alias) => [alias, `${loadedCommand.name} ${sub.name}`])
      )
    ];
    for (const [alias, target] of named) {
      if (client.commands.has(alias)) fail(file, `uses the alias "${alias}", which is a command's name`);
      if (client.aliases.has(alias)) fail(file, `uses the alias "${alias}", which is already taken`);
      client.aliases.set(alias, target);
    }
  }
  return client.commands.size;
}
function loadButtons(client, off) {
  for (const file of find("buttons/**/*.{js,ts}")) {
    const button = importFile(file);
    if (!isObject(button)) fail(file, "should `export default defineButton({ \u2026 })`");
    if (typeof button.id !== "string" || !button.id) fail(file, "is missing `id`");
    if (typeof button.run !== "function") fail(file, "is missing `run`");
    if (client.buttons.has(button.id)) fail(file, `uses the button id "${button.id}" twice`);
    if ((0, import_shared.partIsOff)(off, "buttons", button.id)) continue;
    client.buttons.set(button.id, button);
  }
  return client.buttons.size;
}
function loadContextMenus(client, off) {
  for (const file of find("menus/*.menu.{js,ts}")) {
    const menu = importFile(file);
    if (!isObject(menu)) fail(file, "should `export default defineContextMenu({ \u2026 })`");
    if (typeof menu.name !== "string" || !menu.name) fail(file, "is missing `name`");
    if (typeof menu.description !== "string" || !menu.description) fail(file, "is missing `description`");
    if (menu.type !== "user" && menu.type !== "message") fail(file, "needs a `type` of user or message");
    if (typeof menu.switchedBy !== "string" || !menu.switchedBy) fail(file, "is missing `switchedBy`");
    if (typeof menu.run !== "function") fail(file, "is missing `run`");
    if (client.contextMenus.has(menu.name)) fail(file, `uses the menu name "${menu.name}" twice`);
    if ((0, import_shared.partIsOff)(off, "menus", menu.name)) continue;
    client.contextMenus.set(menu.name, menu);
  }
  return client.contextMenus.size;
}
function loadMessageHandlers(client, off) {
  for (const file of find("events/message/**/*.event.{js,ts}")) {
    const handler = importFile(file);
    if (!isObject(handler)) fail(file, "should `export default defineMessageHandler({ \u2026 })`");
    if (typeof handler.name !== "string" || !handler.name) fail(file, "is missing `name`");
    if (typeof handler.run !== "function") fail(file, "is missing `run`");
    if ((0, import_shared.partIsOff)(off, "messageHandlers", handler.name)) continue;
    client.messageHandlers.push(handler);
  }
  client.messageHandlers.sort((a, b) => (a.order ?? 100) - (b.order ?? 100));
  return client.messageHandlers.length;
}
function loadEvents(client, off) {
  const messageFolder = (0, import_node_path.resolve)(ROOT, "events", "message") + import_node_path.sep;
  const files = find("events/**/*.event.{js,ts}").filter((file) => !file.startsWith(messageFolder));
  let count = 0;
  for (const file of files) {
    const event = importFile(file);
    if (!isObject(event)) fail(file, "should `export default defineEvent({ \u2026 })`");
    if (import_message.MESSAGE_HANDLER in event) {
      fail(file, "is a message handler, so it belongs in events/message/. Delete this stray copy of the folder");
    }
    if (typeof event.name !== "string" || !event.name) fail(file, "is missing `name`");
    if (typeof event.run !== "function") fail(file, "is missing `run`");
    if ((0, import_shared.partIsOff)(off, "events", (0, import_node_path.basename)(file).replace(/\.event\.(js|ts)$/, ""))) continue;
    const handler = event;
    const invoke = (...args) => {
      void Promise.resolve(
        handler.run(client, ...args)
      ).catch((error) => {
        client.logger.error({ err: (0, import_errors.toError)(error), event: handler.name }, "[EVENT_ERROR] An event handler failed.");
      });
    };
    if (event.once === true) client.once(handler.name, invoke);
    else client.on(handler.name, invoke);
    count += 1;
  }
  return count;
}
const MAX_COMMANDS = 100;
async function publishCommands(client) {
  if (client.commands.size > MAX_COMMANDS) {
    throw new import_errors.SetupError(
      [
        `You have ${client.commands.size} commands and Discord allows ${MAX_COMMANDS}.`,
        "",
        "Group related ones under a shared parent rather than deleting them: move",
        "the file into a `subcommands/` folder, then expose it with `asSubcommand()`",
        "from the parent. `src/commands/fun/fun.ts` does exactly this.",
        "",
        "Subcommands do not count towards the limit, so one parent can hold 25."
      ].join("\n")
    );
  }
  const localise = (0, import_commandLocales.localiserFor)((0, import_commandLocales.readCommandTranslations)());
  const body = [
    ...[...client.commands.values()].map((command) => (0, import_command.buildSlashCommand)(command, localise).toJSON()),
    ...[...client.contextMenus.values()].map((menu) => (0, import_contextMenu.buildContextMenu)(menu, localise).toJSON())
  ];
  const rest = new import_discord.REST({ version: "10" }).setToken(client.env.DISCORD_TOKEN);
  const guildId = client.env.DISCORD_DEV_GUILD_ID;
  const route = guildId ? import_discord.Routes.applicationGuildCommands(client.env.DISCORD_CLIENT_ID, guildId) : import_discord.Routes.applicationCommands(client.env.DISCORD_CLIENT_ID);
  await rest.put(route, { body });
  client.logger.debug({ count: body.length, guildId: guildId ?? null }, "[COMMANDS] Published the commands.");
  return body.length;
}
function publishScope(client) {
  return client.env.DISCORD_DEV_GUILD_ID === void 0 ? "every server" : `server ${client.env.DISCORD_DEV_GUILD_ID} only`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MAX_COMMANDS,
  loadEverything,
  publishCommands,
  publishScope
});
//# sourceMappingURL=loader.js.map