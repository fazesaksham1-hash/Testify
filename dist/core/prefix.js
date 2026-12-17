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
var prefix_exports = {};
__export(prefix_exports, {
  PrefixInteraction: () => PrefixInteraction,
  parseMessage: () => parseMessage
});
module.exports = __toCommonJS(prefix_exports);
var import_discord = require("discord.js");
var import_command = require("./command.js");
var import_errors = require("./errors.js");
var import_discord2 = require("../lib/discord/discord.constants.js");
var import_tidyReply = require("../lib/discord/tidyReply.util.js");
const MENTION = /^<@!?(\d+)>$/;
const CHANNEL_MENTION = /^<#(\d+)>$/;
const ROLE_MENTION = /^<@&(\d+)>$/;
const SNOWFLAKE = /^\d{17,20}$/;
function splitArgs(input) {
  const args = [];
  const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
  for (const match of input.matchAll(pattern)) {
    args.push(match[1] ?? match[2] ?? match[3] ?? "");
  }
  return args;
}
function plainlyFor(option, word) {
  switch (option.type) {
    case "integer":
      return /^-?\d+$/.test(word);
    case "number":
      return /^-?\d+(\.\d+)?$/.test(word);
    case "boolean":
      return /^(true|false)$/i.test(word);
    case "user":
      return MENTION.test(word) || SNOWFLAKE.test(word);
    case "channel":
      return CHANNEL_MENTION.test(word) || SNOWFLAKE.test(word);
    case "role":
      return ROLE_MENTION.test(word) || SNOWFLAKE.test(word);
    case "string":
    case "attachment":
      return false;
  }
}
function positionalValues(declared, words) {
  const values = /* @__PURE__ */ new Map();
  const set = (name, value) => {
    if (value !== void 0 && value !== "") values.set(name, value);
  };
  const options = declared.filter((option) => option.type !== "attachment");
  for (const [index, option] of options.entries()) {
    const later = options.slice(index + 1);
    if (option.type !== "string" || later.some((next) => next.type === "string")) {
      set(option.name, words[index]);
      continue;
    }
    const rest = words.slice(index);
    let claimed = Math.max(0, Math.min(later.length, rest.length - 1));
    while (claimed > 0 && !later.slice(0, claimed).every((next, at) => plainlyFor(next, rest[rest.length - claimed + at]))) {
      claimed -= 1;
    }
    set(option.name, rest.slice(0, rest.length - claimed).join(" "));
    later.slice(0, claimed).forEach((next, at) => set(next.name, rest[rest.length - claimed + at]));
    break;
  }
  return values;
}
function parseMessage(content, prefix, botId) {
  const mention = new RegExp(`^<@!?${botId}>\\s+`);
  const mentioned = mention.exec(content)?.[0] ?? null;
  const typed = content.slice(0, prefix.length);
  const used = mentioned ?? (typed.toLowerCase() === prefix.toLowerCase() ? typed : null);
  if (used === null) return null;
  const [name, ...args] = splitArgs(content.slice(used.length).trim());
  if (name === void 0 || name === "") return null;
  return { name: name.toLowerCase(), args, prefix: mentioned === null ? used : null };
}
class PrefixOptions extends import_command.OptionReader {
  message;
  command;
  args;
  parsed = null;
  constructor(message, command, args) {
    super();
    this.message = message;
    this.command = command;
    this.args = args;
  }
  /** Parsed on first use; a missing or unknown subcommand throws, which `runChecks` answers as a refusal. */
  get state() {
    if (this.parsed !== null) return this.parsed;
    const subcommands = (0, import_command.subcommandsOf)(this.command);
    const values = /* @__PURE__ */ new Map();
    let remaining = this.args;
    let declared;
    let subcommand = null;
    const bare = remaining.length === 0 && this.command.run !== void 0;
    if (subcommands.length > 0 && !bare) {
      const wanted = remaining[0]?.toLowerCase() ?? "";
      const chosen = subcommands.find((candidate) => candidate.name === wanted);
      if (!chosen) {
        throw new import_errors.UserFacingError(`Pick one of: ${subcommands.map((sub) => `\`${sub.name}\``).join(", ")}.`);
      }
      subcommand = chosen.name;
      declared = chosen.options ?? [];
      remaining = remaining.slice(1);
    } else {
      declared = this.command.options ?? [];
    }
    for (const [name, value] of positionalValues(declared, remaining)) values.set(name, value);
    this.parsed = { values, subcommand, declared };
    return this.parsed;
  }
  /** Fetches anybody given by ID or mention that the cache lacks, so `t?ban <id>` reaches somebody who has left. */
  async prepare() {
    let state;
    try {
      state = this.state;
    } catch {
      return;
    }
    const guild = this.message.guild;
    const ids = state.declared.filter((option) => option.type === "user").map((option) => state.values.get(option.name) ?? "").map((raw) => MENTION.exec(raw)?.[1] ?? (SNOWFLAKE.test(raw) ? raw : null)).filter((id) => id !== null && !this.message.client.users.cache.has(id));
    await Promise.all(
      ids.map(async (id) => {
        const member = guild === null ? null : await guild.members.fetch(id).catch(() => null);
        if (member === null) await this.message.client.users.fetch(id).catch(() => null);
      })
    );
  }
  raw(name) {
    return this.state.values.get(name);
  }
  declaration(name) {
    return this.state.declared.find((option) => option.name === name);
  }
  getSubcommand(required) {
    const { subcommand } = this.state;
    if (subcommand === null && required !== false) throw new import_errors.UserFacingError("That command needs a subcommand.");
    return subcommand ?? "";
  }
  getString(name, required) {
    return this.require(name, this.text(name), required);
  }
  getInteger(name, required) {
    return this.require(name, this.number(name, Number.isInteger), required);
  }
  getNumber(name, required) {
    return this.require(name, this.number(name, Number.isFinite), required);
  }
  getBoolean(name, required) {
    const raw = this.raw(name)?.toLowerCase();
    if (raw === void 0) return this.require(name, null, required);
    return this.require(name, ["true", "yes", "y", "on", "1"].includes(raw), required);
  }
  getUser(name, required) {
    const raw = this.raw(name);
    if (raw === void 0) return this.require(name, null, required);
    const mentioned = this.message.mentions.users.find((user) => raw.includes(user.id));
    if (mentioned) return this.require(name, mentioned, required);
    const id = MENTION.exec(raw)?.[1] ?? (SNOWFLAKE.test(raw) ? raw : null);
    if (id !== null) {
      const cached = this.message.client.users.cache.get(id);
      if (cached) return this.require(name, cached, required);
    }
    const byName = this.message.guild?.members.cache.find(
      (member) => member.user.username.toLowerCase() === raw.toLowerCase()
    );
    return this.require(name, byName?.user ?? null, required);
  }
  getMember(name) {
    const user = this.getUser(name);
    return user === null ? null : this.message.guild?.members.cache.get(user.id) ?? null;
  }
  getChannel(name, required) {
    const raw = this.raw(name);
    if (raw === void 0) return this.require(name, null, required);
    const id = CHANNEL_MENTION.exec(raw)?.[1] ?? (SNOWFLAKE.test(raw) ? raw : null);
    const found = id !== null ? this.message.guild?.channels.cache.get(id) : this.message.guild?.channels.cache.find((channel) => channel.name === raw.replace(/^#/, ""));
    return this.require(name, found ?? null, required);
  }
  getRole(name, required) {
    const raw = this.raw(name);
    if (raw === void 0) return this.require(name, null, required);
    const id = ROLE_MENTION.exec(raw)?.[1] ?? (SNOWFLAKE.test(raw) ? raw : null);
    const found = id !== null ? this.message.guild?.roles.cache.get(id) : this.message.guild?.roles.cache.find((role) => role.name.toLowerCase() === raw.toLowerCase());
    return this.require(name, found ?? null, required);
  }
  getAttachment(name, required) {
    return this.require(name, this.message.attachments.first() ?? null, required);
  }
  /** Prefix commands have no autocomplete, so this is only here to complete the shape. */
  getFocused() {
    return "";
  }
}
class PrefixInteraction {
  constructor(message, command, args) {
    this.message = message;
    this.id = message.id;
    this.options = new PrefixOptions(message, command, args);
    this.user = message.author;
    this.member = message.member;
    this.guild = message.guild;
    this.guildId = message.guildId;
    this.channel = message.channel;
    this.client = message.client;
    this.commandName = command.name;
  }
  message;
  id;
  options;
  user;
  member;
  guild;
  guildId;
  channel;
  client;
  commandName;
  deferred = false;
  replied = false;
  sent = null;
  /** When a private command's replies, and the message that ran it, are deleted. */
  deadline = null;
  get memberPermissions() {
    if (this.member === null || this.channel === null || this.channel.isDMBased()) return null;
    return this.member.permissionsIn(this.channel);
  }
  /** A message has no thinking state, so the channel shows typing instead. */
  async deferReply() {
    this.deferred = true;
    if (this.channel !== null && "sendTyping" in this.channel) await this.channel.sendTyping();
  }
  async reply(options) {
    return this.send(options);
  }
  async editReply(options) {
    return this.send(options);
  }
  /** A follow-up is a second message, so it never edits the first. */
  async followUp(options) {
    const sent = await this.message.reply(this.tidied(asReply(options)));
    this.deleteLater(sent);
    return sent;
  }
  tidyAway() {
    this.deadline ??= Date.now() + import_discord2.PRIVATE_TIDY_MS;
  }
  async replyBriefly(embed) {
    await (0, import_tidyReply.replyTemporarily)(this.message.client, this.message, embed);
  }
  fetchReply() {
    if (this.sent === null) throw new import_errors.UserFacingError("Nothing has been sent yet.");
    return Promise.resolve(this.sent);
  }
  /** The first answer replies to the message and later ones edit that reply, as a slash command does. */
  async send(options) {
    const payload = this.tidied(asReply(options));
    const first = this.sent === null;
    this.sent = this.sent === null ? await this.message.reply(payload) : await this.sent.edit(payload);
    this.replied = true;
    this.deferred = false;
    if (first) {
      this.deleteLater(this.sent);
      this.deleteLater(this.message);
    }
    return this.sent;
  }
  tidied(payload) {
    return this.deadline === null ? payload : (0, import_tidyReply.withTidyNote)(payload, (0, import_tidyReply.tidyNote)(this.deadline));
  }
  deleteLater(message) {
    if (this.deadline === null) return;
    const client = this.message.client;
    client.timers.after(`tidy:${message.id}`, Math.max(0, this.deadline - Date.now()), async () => {
      await message.delete().catch(() => null);
    });
  }
  respond() {
    return Promise.resolve();
  }
}
function withoutInteractionFlags(options) {
  if (typeof options === "string") return { content: options };
  const { flags, ...rest } = options;
  if (flags === void 0) return rest;
  const kept = new import_discord.MessageFlagsBitField(flags).remove(import_discord.MessageFlags.Ephemeral).bitfield;
  return kept === 0 ? rest : { ...rest, flags: kept };
}
function asReply(options) {
  return { ...withoutInteractionFlags(options), failIfNotExists: false };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  PrefixInteraction,
  parseMessage
});
//# sourceMappingURL=prefix.js.map