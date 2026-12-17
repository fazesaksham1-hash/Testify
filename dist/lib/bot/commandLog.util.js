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
var commandLog_util_exports = {};
__export(commandLog_util_exports, {
  COMMAND_LOG_LIMITS: () => COMMAND_LOG_LIMITS,
  CommandLog: () => CommandLog,
  commandLogEmbed: () => commandLogEmbed,
  commandLogEntry: () => commandLogEntry,
  flushCommandLog: () => flushCommandLog,
  logCommandUse: () => logCommandUse
});
module.exports = __toCommonJS(commandLog_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_command = require("../../core/command.js");
var import_logChannel = require("./logChannel.util.js");
var import_logFields = require("./logFields.util.js");
var import_embeds = require("../discord/embeds.util.js");
const COMMAND_LOG_LIMITS = {
  /** Past this, the oldest waiting entries are dropped and counted, so a flood cannot grow memory for ever. */
  maxWaiting: 1e3,
  /** Discord allows five messages every five seconds in a channel, so one flush never sends more. */
  messagesPerFlush: 5,
  /** Discord's caps on one message: ten embeds, and 6,000 characters across them. */
  embedsPerMessage: 10,
  charactersPerMessage: 6e3
};
function commandLogEntry(input, command, run, at = Date.now()) {
  const subcommand = (0, import_command.chosenSubcommand)(input, command);
  const name = subcommand === null ? command.name : `${command.name} ${subcommand}`;
  const prefix = run.surface === "slash" ? "/" : run.prefix ?? "";
  return {
    surface: run.surface,
    name,
    prefix,
    typed: run.typed !== void 0 && run.typed !== `${prefix}${name}` ? run.typed : null,
    options: (0, import_command.givenOptions)(input, command),
    user: (0, import_logFields.loggedUser)(input.user),
    guild: (0, import_logFields.loggedGuild)(input.guild),
    channel: input.guild === null ? null : (0, import_logFields.loggedChannel)(input.channel, run.channelId),
    ok: run.ok,
    durationMs: run.durationMs,
    at
  };
}
function commandLogEmbed(entry) {
  const fields = [
    { name: "User", value: (0, import_logFields.loggedUserText)(entry.user), inline: true },
    { name: "Server", value: (0, import_logFields.loggedGuildText)(entry.guild), inline: true },
    { name: "Channel", value: (0, import_logFields.loggedChannelText)(entry.channel), inline: true }
  ];
  if (entry.options.length > 0)
    fields.push({ name: "Options", value: (0, import_logFields.loggedOptionsText)(entry.options), inline: false });
  fields.push(
    { name: "Result", value: entry.ok ? "Worked" : "Failed \xB7 see the error log", inline: true },
    { name: "Took", value: `${String(Math.round(entry.durationMs))} ms`, inline: true }
  );
  if (entry.typed !== null) fields.push({ name: "Typed as", value: `\`${entry.typed}\``, inline: true });
  return (0, import_embeds.embed)({
    colour: entry.ok ? import_theme.theme.colours.success : import_theme.theme.colours.error,
    author: (0, import_logFields.logAuthor)(entry.user),
    title: `${entry.ok ? import_theme.theme.emoji.success : import_theme.theme.emoji.error} ${entry.prefix}${entry.name}`,
    fields,
    thumbnail: entry.user.avatarUrl,
    footer: `${entry.surface === "slash" ? "Slash" : "Prefix"} command \xB7 ${entry.guild?.name ?? "Direct message"}`,
    footerIcon: entry.guild?.iconUrl ?? void 0
  }).setTimestamp(entry.at);
}
class CommandLog {
  #waiting = [];
  #dropped = 0;
  record(entry) {
    this.#waiting.push(entry);
    if (this.#waiting.length > COMMAND_LOG_LIMITS.maxWaiting) {
      this.#waiting.shift();
      this.#dropped += 1;
    }
  }
  get size() {
    return this.#waiting.length;
  }
  /** Takes what fits in one flush, an embed per run; anything left waits for the next. */
  take() {
    const batches = [];
    let current = [];
    let length = 0;
    let taken = 0;
    for (const entry of this.#waiting) {
      const built = commandLogEmbed(entry);
      const size = (0, import_discord.embedLength)(built.toJSON());
      if (current.length === COMMAND_LOG_LIMITS.embedsPerMessage || current.length > 0 && length + size > COMMAND_LOG_LIMITS.charactersPerMessage) {
        batches.push(current);
        current = [];
        length = 0;
        if (batches.length === COMMAND_LOG_LIMITS.messagesPerFlush) break;
      }
      current.push(built);
      length += size;
      taken += 1;
    }
    if (current.length > 0) batches.push(current);
    this.#waiting = this.#waiting.slice(taken);
    const dropped = this.#dropped;
    this.#dropped = 0;
    return { batches, dropped };
  }
}
const commandLogs = { slash: new CommandLog(), prefix: new CommandLog() };
function commandLogChannel(client, surface) {
  return surface === "slash" ? client.env.CHANNEL_SLASH_COMMAND_LOG : client.env.CHANNEL_PREFIX_COMMAND_LOG;
}
function logCommandUse(client, input, command, run, logs = commandLogs) {
  if (commandLogChannel(client, run.surface) === void 0) return;
  logs[run.surface].record(commandLogEntry(input, command, run));
}
async function flushCommandLog(client, logs = commandLogs) {
  for (const surface of ["slash", "prefix"]) {
    const channelId = commandLogChannel(client, surface);
    const log = logs[surface];
    if (channelId === void 0 || log.size === 0) continue;
    const { batches, dropped } = log.take();
    for (const [index, embeds] of batches.entries()) {
      const landed = await (0, import_logChannel.postToLogChannel)(client, channelId, {
        ...index === 0 && dropped > 0 ? { content: `-# ${String(dropped)} more were dropped while the log was backed up.` } : {},
        embeds,
        allowedMentions: { parse: [] }
      });
      if (!landed) break;
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  COMMAND_LOG_LIMITS,
  CommandLog,
  commandLogEmbed,
  commandLogEntry,
  flushCommandLog,
  logCommandUse
});
//# sourceMappingURL=commandLog.util.js.map