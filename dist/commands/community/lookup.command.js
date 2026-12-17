"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var lookup_command_exports = {};
__export(lookup_command_exports, {
  default: () => lookup_command_default
});
module.exports = __toCommonJS(lookup_command_exports);
var import_advice = __toESM(require("./subcommands/advice.command.js"));
var import_animalFacts = __toESM(require("./subcommands/animalFacts.command.js"));
var import_meme = __toESM(require("./subcommands/meme.command.js"));
var import_minecraft = __toESM(require("./subcommands/minecraft.command.js"));
var import_translate = __toESM(require("./subcommands/translate.command.js"));
var import_wiki = __toESM(require("./subcommands/wiki.command.js"));
var import_command = require("../../core/command.js");
var lookup_command_default = (0, import_command.defineCommand)({
  name: "lookup",
  description: "Looks something up for you.",
  category: "community",
  subcommands: [
    (0, import_command.asSubcommand)(import_advice.default),
    (0, import_command.asSubcommand)(import_animalFacts.default, ["animalfact"]),
    (0, import_command.asSubcommand)(import_meme.default),
    (0, import_command.asSubcommand)(import_minecraft.default),
    (0, import_command.asSubcommand)(import_translate.default),
    (0, import_command.asSubcommand)(import_wiki.default)
  ]
});
//# sourceMappingURL=lookup.command.js.map