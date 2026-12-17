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
var fun_command_exports = {};
__export(fun_command_exports, {
  default: () => fun_command_default
});
module.exports = __toCommonJS(fun_command_exports);
var import_ascii = __toESM(require("./subcommands/ascii.command.js"));
var import_dadJoke = __toESM(require("./subcommands/dadJoke.command.js"));
var import_fakeTweet = __toESM(require("./subcommands/fakeTweet.command.js"));
var import_hack = __toESM(require("./subcommands/hack.command.js"));
var import_iq = __toESM(require("./subcommands/iq.command.js"));
var import_nitro = __toESM(require("./subcommands/nitro.command.js"));
var import_oogway = __toESM(require("./subcommands/oogway.command.js"));
var import_pepeSign = __toESM(require("./subcommands/pepeSign.command.js"));
var import_relationship = __toESM(require("./subcommands/relationship.command.js"));
var import_command = require("../../core/command.js");
var fun_command_default = (0, import_command.defineCommand)({
  name: "fun",
  description: "Jokes, generators and other nonsense.",
  category: "fun",
  subcommands: [
    (0, import_command.asSubcommand)(import_ascii.default),
    (0, import_command.asSubcommand)(import_dadJoke.default, ["dadjoke"]),
    (0, import_command.asSubcommand)(import_fakeTweet.default, ["faketweet", "tweet"]),
    (0, import_command.asSubcommand)(import_hack.default),
    (0, import_command.asSubcommand)(import_iq.default),
    (0, import_command.asSubcommand)(import_nitro.default),
    (0, import_command.asSubcommand)(import_oogway.default, ["oogway"]),
    (0, import_command.asSubcommand)(import_pepeSign.default, ["sign", "pepesign"]),
    (0, import_command.asSubcommand)(import_relationship.default, ["ship"])
  ]
});
//# sourceMappingURL=fun.command.js.map