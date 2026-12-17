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
var startupFailure_util_exports = {};
__export(startupFailure_util_exports, {
  FATAL_CLOSE_CODES: () => FATAL_CLOSE_CODES,
  exitOnFatalClose: () => exitOnFatalClose,
  explainStartupFailure: () => explainStartupFailure,
  printStartupFailure: () => printStartupFailure,
  startupFailureLines: () => startupFailureLines
});
module.exports = __toCommonJS(startupFailure_util_exports);
var import_discord = require("discord.js");
var import_env = require("../../config/env.js");
var import_instance = require("../../config/instance.js");
var import_errors = require("../../core/errors.js");
var import_terminal = require("../../core/terminal.js");
const WHERE = {
  DISCORD_TOKEN: "Developer Portal \u2192 your app \u2192 Bot \u2192 Reset Token",
  DISCORD_CLIENT_ID: "Developer Portal \u2192 your app \u2192 General Information",
  DISCORD_OWNER_IDS: "Developer Mode on, then right-click yourself \u2192 Copy User ID",
  MONGODB_URI: "mongodb://localhost:27017/testify, or an Atlas string",
  DISCORD_CLIENT_SECRET: "Developer Portal \u2192 your app \u2192 OAuth2 \u2192 Client Secret",
  DASHBOARD_BASE_URL: "where the dashboard opens, e.g. http://localhost:5174",
  DASHBOARD_SESSION_SECRET: "npm run secret -- --write puts one in for you"
};
const TOKEN_REJECTED = {
  title: "Discord rejected the bot token",
  tone: "error",
  lines: [
    "DISCORD_TOKEN is wrong, or was reset after you copied it.",
    "",
    `Get a fresh one: ${WHERE.DISCORD_TOKEN ?? ""}`
  ]
};
const FATAL_CLOSE_CODES = {
  4004: TOKEN_REJECTED,
  4014: {
    title: "Two privileged intents are switched off",
    tone: "error",
    lines: [
      "The bot reads members and messages, and Discord has to be told it may.",
      "",
      "Developer Portal \u2192 your app \u2192 Bot \u2192 Privileged Gateway Intents:",
      "  \u2022 Server Members Intent",
      "  \u2022 Message Content Intent",
      "",
      "Save, then start the bot again. Nothing else needs changing."
    ]
  }
};
function envFailure(error, paint) {
  const file = error.file;
  const width = Math.max(...error.problems.map((problem) => problem.key.length));
  const lines = [];
  if (!file.exists) {
    lines.push(`There is no ${paint.bold(file.name)} file yet, so nothing is configured.`, "");
  } else {
    lines.push(`${paint.bold(file.name)} needs ${error.problems.length === 1 ? "one change" : "a few changes"}:`, "");
  }
  for (const problem of error.problems) {
    lines.push(`  ${paint.yellow("\u2022")} ${paint.bold(problem.key.padEnd(width))}  ${problem.message}`);
    const where = WHERE[problem.key];
    if (problem.missing && where !== void 0) lines.push(`    ${paint.dim(`\u21B3 ${where}`)}`);
  }
  lines.push("", ...fixEnv(file, paint));
  return { title: "The bot is not configured yet", tone: "warning", lines };
}
function fixEnv(file, paint) {
  const dev = file.name === ".env.development";
  const setup = dev ? "npm run setup -- --dev" : "npm run setup";
  const template = dev ? ".env.development.example" : ".env.example";
  return [
    `${paint.cyan("\u279C")} Run ${paint.bold(setup)} to be asked for each value,`,
    `  or copy ${paint.bold(template)} to ${paint.bold(file.name)} and fill it in.`
  ];
}
function instanceFailure(error, paint) {
  const width = Math.max(...error.problems.map((problem) => problem.key.length));
  const count = error.problems.length === 1 ? "one change" : "a few changes";
  return {
    title: "The config needs attention",
    tone: "warning",
    lines: [
      `${paint.bold(error.file.name)} needs ${count}:`,
      "",
      ...error.problems.map(
        (problem) => `  ${paint.yellow("\u2022")} ${paint.bold(problem.key.padEnd(width))}  ${problem.message}`
      ),
      "",
      `${paint.cyan("\u279C")} Fix it, or remove it to use the built-in settings.`,
      `  ${paint.bold("docs/customising.md")} explains every setting.`
    ]
  };
}
function discordFailure(error) {
  if (error.status === 401) return TOKEN_REJECTED;
  if (error.code === 10002) {
    return {
      title: "That application does not exist",
      tone: "error",
      lines: [
        "DISCORD_CLIENT_ID does not match the application",
        "that DISCORD_TOKEN belongs to.",
        "",
        `Copy the ID from ${WHERE.DISCORD_CLIENT_ID ?? ""}.`
      ]
    };
  }
  if (error.code === 50001) {
    return {
      title: "The bot cannot add commands to your test server",
      tone: "error",
      lines: [
        "DISCORD_DEV_GUILD_ID names a server the bot is not in, or the bot",
        "was invited there without the applications.commands scope.",
        "",
        "Invite it to that server again, or leave DISCORD_DEV_GUILD_ID",
        "blank to register the commands everywhere."
      ]
    };
  }
  return null;
}
const CONNECTION_CODES = /* @__PURE__ */ new Set([
  "ENOTFOUND",
  "EAI_AGAIN",
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_SOCKET"
]);
function connectionCode(error) {
  for (let current = error, depth = 0; current instanceof Error && depth < 3; depth++) {
    const code = current.code;
    if (typeof code === "string" && CONNECTION_CODES.has(code)) return code;
    if (current.name === "AbortError") return "timed out";
    current = current.cause;
  }
  return null;
}
const NETWORK_ADVICE = [
  "",
  "Check this machine's internet connection, and any firewall, proxy",
  "or VPN that could be blocking discord.com.",
  "",
  "Nothing in your settings needs changing."
];
function unreachableFailure(error) {
  if (error instanceof import_discord.HTTPError) {
    return {
      title: "Discord is having problems",
      tone: "error",
      lines: [
        `Discord answered with ${error.status}, a fault on its side rather than yours.`,
        "",
        "Check discordstatus.com, and start the bot again once it has recovered."
      ]
    };
  }
  if (error instanceof import_discord.DiscordAPIError && typeof error.code !== "number") {
    return {
      title: "Discord could not be reached",
      tone: "error",
      lines: [`Something other than Discord answered the request, with ${error.status}.`, ...NETWORK_ADVICE]
    };
  }
  const code = connectionCode(error);
  if (code === null) return null;
  return {
    title: "Discord could not be reached",
    tone: "error",
    lines: [`The connection to Discord failed (${code}).`, ...NETWORK_ADVICE]
  };
}
function explainStartupFailure(error, paint = (0, import_terminal.painter)()) {
  if (error instanceof import_env.EnvError) return envFailure(error, paint);
  if (error instanceof import_instance.InstanceError) return instanceFailure(error, paint);
  if (error instanceof import_errors.SetupError) {
    return { title: "The bot could not start", tone: "error", lines: error.message.split("\n") };
  }
  if (error instanceof import_discord.DiscordAPIError) {
    const known = discordFailure(error);
    if (known !== null) return known;
  }
  const unreachable = unreachableFailure(error);
  if (unreachable !== null) return unreachable;
  if (error instanceof Error && "code" in error && error.code === "TokenInvalid") return TOKEN_REJECTED;
  const problem = error instanceof Error ? error : new Error(String(error));
  return {
    title: "Something went wrong while starting",
    tone: "error",
    lines: [problem.message, "", "This looks like a bug rather than a set-up problem. The stack is below."],
    ...problem.stack === void 0 ? {} : { stack: problem.stack }
  };
}
function startupFailureLines(failure, paint = (0, import_terminal.painter)()) {
  const label = failure.tone === "warning" ? "SETUP" : "ERROR";
  return [
    "",
    `  ${(0, import_terminal.badge)(label, failure.tone, paint)} ${paint.bold(failure.title)}`,
    "",
    ...(0, import_terminal.box)("", failure.lines, failure.tone, paint).map((line) => `  ${line}`),
    ...failure.stack === void 0 ? [] : ["", paint.dim(failure.stack)],
    ""
  ];
}
function printStartupFailure(error) {
  const paint = (0, import_terminal.painter)((0, import_terminal.colourEnabled)(process.stderr));
  process.stderr.write(`${startupFailureLines(explainStartupFailure(error, paint), paint).join("\n")}
`);
}
function exitOnFatalClose(client, exit = (code) => process.exit(code)) {
  client.on(import_discord.Events.ShardDisconnect, (event) => {
    const failure = FATAL_CLOSE_CODES[event.code];
    if (failure === void 0 || client.isReady()) return;
    const paint = (0, import_terminal.painter)((0, import_terminal.colourEnabled)(process.stderr));
    process.stderr.write(`${startupFailureLines(failure, paint).join("\n")}
`);
    exit(1);
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  FATAL_CLOSE_CODES,
  exitOnFatalClose,
  explainStartupFailure,
  printStartupFailure,
  startupFailureLines
});
//# sourceMappingURL=startupFailure.util.js.map