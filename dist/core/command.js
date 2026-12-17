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
var command_exports = {};
__export(command_exports, {
  OptionReader: () => OptionReader,
  asMember: () => asMember,
  asSubcommand: () => asSubcommand,
  buildSlashCommand: () => buildSlashCommand,
  channelOption: () => channelOption,
  chosenSubcommand: () => chosenSubcommand,
  defineCommand: () => defineCommand,
  dispatch: () => dispatch,
  givenOptions: () => givenOptions,
  inGuild: () => inGuild,
  inTextChannel: () => inTextChannel,
  privately: () => privately,
  roleOption: () => roleOption,
  stringKey: () => stringKey,
  subcommandsOf: () => subcommandsOf,
  textChannelOption: () => textChannelOption
});
module.exports = __toCommonJS(command_exports);
var import_discord = require("discord.js");
var import_errors = require("./errors.js");
class OptionReader {
  number(name, valid) {
    const raw = this.raw(name);
    if (raw === void 0) return null;
    const parsed = Number(raw);
    if (!valid(parsed)) throw new import_errors.UserFacingError(`\`${name}\` has to be a number.`);
    if (Math.abs(parsed) > Number.MAX_SAFE_INTEGER) throw new import_errors.UserFacingError(`\`${name}\` is too large.`);
    return this.withinDeclaration(name, parsed);
  }
  text(name) {
    const raw = this.raw(name);
    return raw === void 0 ? null : this.withinDeclaration(name, String(raw));
  }
  /** Discord refuses a slash command's value outside its declaration; nothing else does, so this does. */
  withinDeclaration(name, value) {
    const option = this.declaration(name);
    if (option === void 0) return value;
    if (option.choices !== void 0 && option.choices.length > 0) {
      const typed = typeof value === "string" ? value.toLowerCase() : value;
      const choice = option.choices.find(
        (one) => typeof one.value === "string" ? one.value.toLowerCase() === typed : one.value === typed
      );
      if (choice === void 0) {
        const listed = option.choices.map((one) => `\`${String(one.value)}\``).join(", ");
        throw new import_errors.UserFacingError(`\`${name}\` has to be one of ${listed}.`);
      }
      return choice.value;
    }
    if (typeof value === "number") {
      if (option.min !== void 0 && value < option.min) {
        throw new import_errors.UserFacingError(`\`${name}\` has to be at least ${String(option.min)}.`);
      }
      if (option.max !== void 0 && value > option.max) {
        throw new import_errors.UserFacingError(`\`${name}\` has to be ${String(option.max)} or less.`);
      }
    } else if (option.maxLength !== void 0 && value.length > option.maxLength) {
      throw new import_errors.UserFacingError(`\`${name}\` can be ${String(option.maxLength)} characters at most.`);
    }
    return value;
  }
  require(name, value, required) {
    if (value === null && required === true) throw new import_errors.UserFacingError(`You need to give me \`${name}\`.`);
    return value;
  }
}
function defineCommand(command) {
  return command;
}
function subcommandsOf(command) {
  return command.subcommands ?? [];
}
function asSubcommand(command, aliases = []) {
  if (command.subcommands?.length) {
    throw new Error(`${command.name} already has subcommands, and Discord only allows one level of nesting.`);
  }
  if (!command.run) throw new Error(`${command.name} has no run function to fold in.`);
  return {
    name: command.name,
    description: command.description,
    ...command.options ? { options: command.options } : {},
    // The command keeps its own name as a prefix alias, so `t?meme` still works.
    aliases: [command.name, ...command.aliases ?? [], ...aliases],
    ...command.private === true ? { private: true } : {},
    run: async (interaction, client) => command.run?.(interaction, client)
  };
}
function withEphemeral(options) {
  const flags = new import_discord.MessageFlagsBitField(options?.flags ?? 0);
  return { ...options, flags: flags.add(import_discord.MessageFlags.Ephemeral).bitfield };
}
function privately(interaction) {
  if (interaction.tidyAway !== void 0) {
    interaction.tidyAway();
    return interaction;
  }
  return new Proxy(interaction, {
    get(target, property) {
      if (property === "reply") return (options) => target.reply(withEphemeral(options));
      if (property === "followUp") return (options) => target.followUp(withEphemeral(options));
      if (property === "deferReply") {
        return (options) => target.deferReply(withEphemeral(options));
      }
      const value = Reflect.get(target, property, target);
      return typeof value === "function" ? value.bind(target) : value;
    }
  });
}
function readOption(options, option) {
  const { name } = option;
  switch (option.type) {
    case "string":
      return options.getString(name);
    case "integer": {
      const value = options.getInteger(name);
      return value === null ? null : String(value);
    }
    case "number": {
      const value = options.getNumber(name);
      return value === null ? null : String(value);
    }
    case "boolean": {
      const value = options.getBoolean(name);
      return value === null ? null : value ? "Yes" : "No";
    }
    case "user": {
      const user = options.getUser(name);
      return user === null ? null : `@${user.username} (${user.id})`;
    }
    case "channel": {
      const channel = options.getChannel(name);
      return channel === null ? null : `#${channel.name ?? "unknown"} (${channel.id})`;
    }
    case "role": {
      const role = options.getRole(name);
      return role === null ? null : `@${role.name} (${role.id})`;
    }
    case "attachment": {
      const file = options.getAttachment(name);
      return file === null ? null : `${file.name} (${file.url})`;
    }
  }
}
function chosenSubcommand(input, command) {
  if (subcommandsOf(command).length === 0) return null;
  try {
    return input.options.getSubcommand(false) || null;
  } catch {
    return null;
  }
}
function givenOptions(input, command) {
  const subcommands = subcommandsOf(command);
  const chosen = chosenSubcommand(input, command);
  const declared = subcommands.length > 0 ? subcommands.find((candidate) => candidate.name === chosen)?.options ?? [] : command.options ?? [];
  const given = [];
  for (const option of declared) {
    let value;
    try {
      value = readOption(input.options, option);
    } catch {
      continue;
    }
    if (value !== null) given.push({ name: option.name, value: option.unlogged === true ? null : value });
  }
  return given;
}
async function dispatch(interaction, command, client) {
  const subcommands = subcommandsOf(command);
  const chosen = subcommands.length > 0 ? interaction.options.getSubcommand(false) : null;
  const subcommand = subcommands.find((candidate) => candidate.name === chosen);
  const input = command.private === true || subcommand?.private === true ? privately(interaction) : interaction;
  if (subcommand) {
    await subcommand.run(input, client);
    return;
  }
  if (!command.run) {
    throw new import_errors.UserFacingError(`Pick a subcommand: ${subcommands.map((sub) => `\`${sub.name}\``).join(", ")}.`);
  }
  await command.run(input, client);
}
function stringKey(command, sub, option) {
  return [command, sub, option === void 0 ? void 0 : `--${option}`].filter((part) => part !== void 0).join(" ");
}
const untranslated = () => void 0;
function buildSlashCommand(command, localise = untranslated) {
  const builder = new import_discord.SlashCommandBuilder().setName(command.name).setDescription(command.description).setDescriptionLocalizations(localise(command.name) ?? null);
  builder.setContexts(
    command.guildOnly ? [import_discord.InteractionContextType.Guild] : [import_discord.InteractionContextType.Guild, import_discord.InteractionContextType.BotDM, import_discord.InteractionContextType.PrivateChannel]
  );
  if (command.nsfw) builder.setNSFW(true);
  if (command.ownerOnly === true) builder.setDefaultMemberPermissions(0);
  else if (command.permissions?.length) {
    builder.setDefaultMemberPermissions(new import_discord.PermissionsBitField(command.permissions).bitfield);
  }
  for (const option of command.options ?? [])
    addOption(builder, option, localise(stringKey(command.name, void 0, option.name)));
  for (const sub of command.subcommands ?? []) {
    const key = stringKey(command.name, sub.name);
    builder.addSubcommand((subBuilder) => {
      subBuilder.setName(sub.name).setDescription(sub.description).setDescriptionLocalizations(localise(key) ?? null);
      for (const option of sub.options ?? [])
        addOption(subBuilder, option, localise(stringKey(command.name, sub.name, option.name)));
      return subBuilder;
    });
  }
  return builder;
}
function addOption(host, option, translated) {
  const required = option.required ?? false;
  const localised = translated ?? null;
  switch (option.type) {
    case "string":
      host.addStringOption((builder) => {
        builder.setName(option.name).setDescription(option.description).setDescriptionLocalizations(localised).setRequired(required);
        if (option.maxLength !== void 0) builder.setMaxLength(option.maxLength);
        if (option.autocomplete) builder.setAutocomplete(true);
        else if (option.choices) {
          builder.addChoices(...option.choices.map((c) => ({ name: c.name, value: String(c.value) })));
        }
        return builder;
      });
      return;
    case "integer":
      host.addIntegerOption((builder) => {
        builder.setName(option.name).setDescription(option.description).setDescriptionLocalizations(localised).setRequired(required);
        if (option.min !== void 0) builder.setMinValue(option.min);
        if (option.max !== void 0) builder.setMaxValue(option.max);
        if (option.autocomplete) builder.setAutocomplete(true);
        else if (option.choices) {
          builder.addChoices(...option.choices.map((c) => ({ name: c.name, value: Number(c.value) })));
        }
        return builder;
      });
      return;
    case "number":
      host.addNumberOption((builder) => {
        builder.setName(option.name).setDescription(option.description).setDescriptionLocalizations(localised).setRequired(required);
        if (option.min !== void 0) builder.setMinValue(option.min);
        if (option.max !== void 0) builder.setMaxValue(option.max);
        return builder;
      });
      return;
    case "boolean":
      host.addBooleanOption(
        (b) => b.setName(option.name).setDescription(option.description).setDescriptionLocalizations(localised).setRequired(required)
      );
      return;
    case "user":
      host.addUserOption(
        (b) => b.setName(option.name).setDescription(option.description).setDescriptionLocalizations(localised).setRequired(required)
      );
      return;
    case "channel":
      host.addChannelOption(
        (b) => b.setName(option.name).setDescription(option.description).setDescriptionLocalizations(localised).setRequired(required)
      );
      return;
    case "role":
      host.addRoleOption(
        (b) => b.setName(option.name).setDescription(option.description).setDescriptionLocalizations(localised).setRequired(required)
      );
      return;
    case "attachment":
      host.addAttachmentOption(
        (b) => b.setName(option.name).setDescription(option.description).setDescriptionLocalizations(localised).setRequired(required)
      );
      return;
  }
}
function inGuild(interaction) {
  if (!interaction.guild) throw new import_errors.UserFacingError("This command only works inside a server.");
  return interaction.guild;
}
function asMember(interaction) {
  const member = interaction.member;
  if (!member || !("guild" in member)) throw new import_errors.UserFacingError("This command only works inside a server.");
  return member;
}
function inTextChannel(interaction) {
  const channel = interaction.channel;
  if (!channel || !("guild" in channel)) throw new import_errors.UserFacingError("This command only works inside a server.");
  return channel;
}
function textChannelOption(interaction, name) {
  const picked = interaction.options.getChannel(name);
  if (!picked) return null;
  const channel = interaction.guild?.channels.cache.get(picked.id);
  if (!channel?.isTextBased()) throw new import_errors.UserFacingError(`${picked.name} is not a channel I can send messages in.`);
  return channel;
}
function channelOption(interaction, name) {
  const picked = interaction.options.getChannel(name);
  if (!picked) return null;
  const channel = interaction.guild?.channels.cache.get(picked.id);
  if (!channel) throw new import_errors.UserFacingError("I could not find that channel in this server.");
  return channel;
}
function roleOption(interaction, name, required = false) {
  const picked = interaction.options.getRole(name, required);
  if (!picked) return null;
  const role = interaction.guild?.roles.cache.get(picked.id);
  if (!role) throw new import_errors.UserFacingError("I could not find that role in this server.");
  return role;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  OptionReader,
  asMember,
  asSubcommand,
  buildSlashCommand,
  channelOption,
  chosenSubcommand,
  defineCommand,
  dispatch,
  givenOptions,
  inGuild,
  inTextChannel,
  privately,
  roleOption,
  stringKey,
  subcommandsOf,
  textChannelOption
});
//# sourceMappingURL=command.js.map