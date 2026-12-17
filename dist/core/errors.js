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
var errors_exports = {};
__export(errors_exports, {
  ServiceError: () => ServiceError,
  SetupError: () => SetupError,
  UserFacingError: () => UserFacingError,
  runButton: () => runButton,
  runCommand: () => runCommand,
  tell: () => tell,
  toError: () => toError
});
module.exports = __toCommonJS(errors_exports);
var import_node_crypto = require("node:crypto");
var import_discord = require("discord.js");
var import_theme = require("../config/theme.js");
var import_command = require("./command.js");
var import_language = require("./language.js");
var import_errorTriage = require("../lib/bot/errorTriage.util.js");
var import_logFields = require("../lib/bot/logFields.util.js");
var import_shardlens = require("../lib/bot/shardlens.util.js");
var import_embeds = require("../lib/discord/embeds.util.js");
class UserFacingError extends Error {
  constructor(message) {
    super(message);
    this.name = "UserFacingError";
  }
}
class ServiceError extends Error {
  constructor(service, cause, status = null) {
    super(`${service} is not responding`);
    this.service = service;
    this.cause = cause;
    this.status = status;
    this.name = "ServiceError";
  }
  service;
  cause;
  status;
}
class SetupError extends Error {
  constructor(message) {
    super(message);
    this.name = "SetupError";
  }
}
function toError(value) {
  if (value instanceof Error) return value;
  if (typeof value !== "object" || value === null) return new Error(String(value));
  try {
    return new Error(JSON.stringify(value));
  } catch {
    return new Error(Object.prototype.toString.call(value));
  }
}
function failureEmbed(message, title) {
  const built = new import_discord.EmbedBuilder().setColor(import_theme.theme.colours.error);
  return title === void 0 ? built.setDescription(`${import_theme.theme.emoji.error} ${message}`) : built.setTitle(`${import_theme.theme.emoji.error} ${title}`).setDescription(message);
}
function errorReference() {
  return (0, import_node_crypto.randomBytes)(4).readUInt32BE(0).toString(36).toUpperCase().padStart(6, "0").slice(-6);
}
async function runCommand(interaction, command, client) {
  try {
    await (0, import_shardlens.measured)(client, interaction, () => (0, import_command.dispatch)(interaction, command, client));
    return { ok: true, reference: null, error: void 0 };
  } catch (error) {
    const reference = await reportFailure(interaction, error, client, command.name, `\`/${command.name}\``, command);
    return { ok: false, reference, error };
  }
}
async function runButton(interaction, handler, client, label) {
  try {
    await (0, import_shardlens.measured)(client, interaction, handler);
  } catch (error) {
    await reportFailure(interaction, error, client, label, null);
  }
}
async function reportFailure(interaction, error, client, label, what, command) {
  if (error instanceof UserFacingError || error instanceof SetupError) {
    if (error instanceof SetupError)
      client.logger.error({ err: error, command: label }, "[COMMAND_ERROR] A command failed.");
    await tell(interaction, failureEmbed(error.message));
    return null;
  }
  if (error instanceof ServiceError) {
    client.logger.error({ err: error, command: label }, "[COMMAND_ERROR] A command failed.");
    await tell(interaction, failureEmbed((0, import_language.say)((0, import_language.readerLanguage)(interaction), "serviceDown", { service: error.service })));
    return null;
  }
  const reference = errorReference();
  client.logger.error(
    { err: toError(error), command: label, reference, user: interaction.user.id, guild: interaction.guildId },
    "[COMMAND_ERROR] A command failed."
  );
  await postToErrorChannel(client, { label, reference, interaction, error: toError(error), command });
  const language = (0, import_language.readerLanguage)(interaction);
  const doing = what === null ? (0, import_language.say)(language, "failureDoing") : (0, import_language.say)(language, "failureRunning", { command: what });
  await tell(
    interaction,
    failureEmbed((0, import_language.say)(language, "failure", { what: doing, reference }), (0, import_language.say)(language, "failureTitle"))
  );
  return reference;
}
async function tell(interaction, embed2) {
  const privately = { embeds: [embed2], flags: import_discord.MessageFlags.Ephemeral };
  try {
    if ("replyBriefly" in interaction && typeof interaction.replyBriefly === "function") {
      await interaction.replyBriefly(embed2);
    } else if (!interaction.deferred && !interaction.replied) {
      await interaction.reply(privately);
    } else if (interaction.deferred && interaction.ephemeral === true) {
      await interaction.editReply({ embeds: [embed2] });
    } else {
      if (interaction.deferred && interaction.ephemeral === false) await interaction.deleteReply?.();
      await interaction.followUp(privately);
    }
  } catch {
  }
}
function errorLogEmbed(report) {
  const { interaction, error, command } = report;
  const user = (0, import_logFields.loggedUser)(interaction.user);
  let title = `Button failed \xB7 ${report.label}`;
  const fields = [
    { name: "Reference", value: `\`${report.reference}\``, inline: true },
    { name: "User", value: (0, import_logFields.loggedUserText)(user), inline: true },
    ...(0, import_logFields.placeFields)(interaction)
  ];
  if (command !== void 0) {
    const input = interaction;
    const subcommand = (0, import_command.chosenSubcommand)(input, command);
    title = `Command failed \xB7 /${command.name}${subcommand === null ? "" : ` ${subcommand}`}`;
    const options = (0, import_command.givenOptions)(input, command);
    if (options.length > 0) fields.push({ name: "Options", value: (0, import_logFields.loggedOptionsText)(options), inline: false });
  } else if ("targetId" in interaction) {
    title = `Right-click action failed \xB7 ${report.label}`;
  } else if ("customId" in interaction) {
    fields.push({ name: "Custom ID", value: `\`${interaction.customId}\``, inline: false });
  }
  fields.push({
    name: "Stack",
    value: `\`\`\`
${(error.stack ?? error.message).slice(0, 1e3)}
\`\`\``,
    inline: false
  });
  return (0, import_embeds.embed)({
    colour: import_theme.theme.colours.error,
    author: (0, import_logFields.logAuthor)(user),
    title: `${import_theme.theme.emoji.error} ${title}`,
    description: `**${error.name}:** ${error.message.slice(0, 500)}`,
    fields,
    thumbnail: user.avatarUrl,
    footer: `Reference ${report.reference}`
  });
}
async function postToErrorChannel(client, report) {
  const channelId = client.env.CHANNEL_ERROR_LOG;
  if (!channelId) return;
  try {
    const channel = await client.channels.fetch(channelId);
    if (!channel?.isTextBased() || !channel.isSendable()) return;
    await channel.send({
      embeds: [errorLogEmbed(report)],
      components: [(0, import_errorTriage.triageRow)(null)],
      allowedMentions: { parse: [] }
    });
  } catch (reportError) {
    client.logger.warn(
      { err: toError(reportError) },
      "[ERROR_CHANNEL] Could not post to the error channel. Check the bot can send messages and embeds there."
    );
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ServiceError,
  SetupError,
  UserFacingError,
  runButton,
  runCommand,
  tell,
  toError
});
//# sourceMappingURL=errors.js.map