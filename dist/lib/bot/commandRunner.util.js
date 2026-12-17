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
var commandRunner_util_exports = {};
__export(commandRunner_util_exports, {
  ALLOWED_IN_DASHBOARD: () => ALLOWED_IN_DASHBOARD,
  DashboardInteraction: () => DashboardInteraction,
  DashboardOptions: () => DashboardOptions,
  NEVER_IN_DASHBOARD: () => NEVER_IN_DASHBOARD,
  optionsFor: () => optionsFor,
  runnableInDashboard: () => runnableInDashboard,
  serialiseReply: () => serialiseReply
});
module.exports = __toCommonJS(commandRunner_util_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
const ALLOWED_IN_DASHBOARD = [
  "bot",
  "guild-list",
  "member-count",
  "permissions",
  "ping",
  "role-info",
  "server-info",
  "user-info"
];
const NEVER_IN_DASHBOARD = ["eval", "dm", "flush-logs"];
function runnableInDashboard(name) {
  return ALLOWED_IN_DASHBOARD.includes(name) && !NEVER_IN_DASHBOARD.includes(name);
}
function optionsFor(command, subcommand) {
  if (subcommand === null) return command.options ?? [];
  const found = (0, import_command.subcommandsOf)(command).find((candidate) => candidate.name === subcommand);
  if (found === void 0) throw new import_errors.UserFacingError(`\`${command.name}\` has no \`${subcommand}\` subcommand.`);
  return found.options ?? [];
}
class DashboardOptions extends import_command.OptionReader {
  constructor(client, guild, declared, subcommand, args) {
    super();
    this.client = client;
    this.guild = guild;
    this.declared = declared;
    this.subcommand = subcommand;
    for (const option of declared) {
      if (!Object.hasOwn(args, option.name)) continue;
      const given = args[option.name];
      if (given !== void 0) this.values.set(option.name, given);
    }
  }
  client;
  guild;
  declared;
  subcommand;
  values = /* @__PURE__ */ new Map();
  raw(name) {
    return this.values.get(name);
  }
  declaration(name) {
    return this.declared.find((option) => option.name === name);
  }
  getSubcommand(required = true) {
    if (this.subcommand === null && required) throw new import_errors.UserFacingError("Pick which part of this command to run.");
    return this.subcommand ?? "";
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
    const raw = this.values.get(name);
    if (raw === void 0) return this.require(name, null, required);
    return this.require(name, raw === true || raw === "true", required);
  }
  getUser(name, required) {
    const id = this.id(name);
    if (id === null) return this.require(name, null, required);
    return this.require(name, this.client.users.cache.get(id) ?? null, required);
  }
  getChannel(name, required) {
    const id = this.id(name);
    if (id === null) return this.require(name, null, required);
    return this.require(name, this.guild?.channels.cache.get(id) ?? null, required);
  }
  getRole(name, required) {
    const id = this.id(name);
    if (id === null) return this.require(name, null, required);
    return this.require(name, this.guild?.roles.cache.get(id) ?? null, required);
  }
  getAttachment(name, required) {
    if (required === true) throw new import_errors.UserFacingError(`\`${name}\` is a file, which cannot be sent from here.`);
    return null;
  }
  getFocused() {
    return "";
  }
  /** Declared once so a getter cannot read an option the command never asked for. */
  get declaredNames() {
    return this.declared.map((option) => option.name);
  }
  id(name) {
    const raw = this.values.get(name);
    if (raw === void 0) return null;
    const text = String(raw);
    if (!/^\d{17,20}$/.test(text)) throw new import_errors.UserFacingError(`\`${name}\` has to be a Discord ID.`);
    return text;
  }
}
class DashboardInteraction {
  captured = [];
  options;
  user;
  member;
  guild;
  guildId;
  /** Always null, because there is no channel behind an HTTP request. */
  channel = null;
  client;
  commandName;
  deferred = false;
  replied = false;
  constructor(client, command, user, guild, request) {
    this.client = client;
    this.commandName = command.name;
    this.user = user;
    this.guild = guild;
    this.guildId = guild?.id ?? null;
    this.member = guild?.members.cache.get(user.id) ?? null;
    this.options = new DashboardOptions(
      client,
      guild,
      optionsFor(command, request.subcommand ?? null),
      request.subcommand ?? null,
      request.args
    );
  }
  deferReply() {
    this.deferred = true;
    return Promise.resolve({});
  }
  reply(options) {
    this.replied = true;
    this.captured.push(options);
    return Promise.resolve({});
  }
  editReply(options) {
    this.replied = true;
    this.captured.push(options);
    return Promise.resolve({});
  }
  followUp(options) {
    this.captured.push(options);
    return Promise.resolve({});
  }
  fetchReply() {
    return Promise.resolve({ id: "dashboard" });
  }
  showModal() {
    throw new import_errors.UserFacingError("That command asks a follow-up question, which only works inside Discord.");
  }
}
function asEmbed(value) {
  if (value === null || typeof value !== "object") return null;
  const candidate = value;
  return typeof candidate.toJSON === "function" ? candidate.toJSON() : value;
}
function serialiseReply(reply) {
  if (typeof reply === "string") return [{ kind: "text", content: reply }];
  const outputs = [];
  const payload = reply;
  if (typeof payload.content === "string" && payload.content !== "") {
    outputs.push({ kind: "text", content: payload.content });
  }
  for (const raw of payload.embeds ?? []) {
    const embed = asEmbed(raw);
    if (embed === null) continue;
    outputs.push({
      kind: "embed",
      title: embed.title ?? null,
      description: embed.description ?? null,
      colour: embed.color ?? null,
      fields: (embed.fields ?? []).map((field) => ({
        name: field.name,
        value: field.value,
        inline: field.inline === true
      })),
      footer: embed.footer?.text ?? null
    });
  }
  if ((payload.components ?? []).length > 0) {
    outputs.push({ kind: "dropped", what: isV2(payload.flags) ? "panel" : "buttons" });
  }
  if ((payload.files ?? []).length > 0) outputs.push({ kind: "dropped", what: "attachment" });
  return outputs;
}
function isV2(flags) {
  if (typeof flags === "number") return (flags & import_discord.MessageFlags.IsComponentsV2) !== 0;
  return (flags ?? []).includes(import_discord.MessageFlags.IsComponentsV2);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ALLOWED_IN_DASHBOARD,
  DashboardInteraction,
  DashboardOptions,
  NEVER_IN_DASHBOARD,
  optionsFor,
  runnableInDashboard,
  serialiseReply
});
//# sourceMappingURL=commandRunner.util.js.map