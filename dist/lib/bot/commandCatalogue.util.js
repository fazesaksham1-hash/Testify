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
var commandCatalogue_util_exports = {};
__export(commandCatalogue_util_exports, {
  buildCatalogue: () => buildCatalogue,
  summariseCommand: () => summariseCommand
});
module.exports = __toCommonJS(commandCatalogue_util_exports);
var import_discord = require("discord.js");
function optionOf(option) {
  return {
    name: option.name,
    description: option.description,
    type: option.type,
    required: option.required ?? false,
    choices: option.choices ?? [],
    min: option.min ?? null,
    max: option.max ?? null
  };
}
function subcommandOf(subcommand) {
  return {
    name: subcommand.name,
    description: subcommand.description,
    aliases: subcommand.aliases ?? [],
    options: (subcommand.options ?? []).map(optionOf)
  };
}
function permissionNames(permissions) {
  if (permissions === void 0 || permissions.length === 0) return [];
  return new import_discord.PermissionsBitField(permissions).toArray();
}
function summariseCommand(command) {
  return {
    name: command.name,
    description: command.description,
    category: command.category,
    aliases: command.aliases ?? [],
    subcommands: (command.subcommands ?? []).map(subcommandOf),
    options: (command.options ?? []).map(optionOf),
    permissions: permissionNames(command.permissions),
    botPermissions: permissionNames(command.botPermissions),
    cooldownMs: command.cooldown ?? null,
    guildOnly: command.guildOnly ?? false,
    ownerOnly: command.ownerOnly ?? false,
    nsfw: command.nsfw ?? false
  };
}
function buildCatalogue(commands, options) {
  const summaries = [...commands].filter((command) => options.includeOwnerOnly || command.ownerOnly !== true).map(summariseCommand).sort((left, right) => left.name.localeCompare(right.name));
  return {
    commands: summaries,
    categories: [...new Set(summaries.map((command) => command.category))].sort(
      (left, right) => left.localeCompare(right)
    ),
    prefix: options.prefix
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildCatalogue,
  summariseCommand
});
//# sourceMappingURL=commandCatalogue.util.js.map