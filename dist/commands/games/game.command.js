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
var game_command_exports = {};
__export(game_command_exports, {
  default: () => game_command_default
});
module.exports = __toCommonJS(game_command_exports);
var import_eightBall = __toESM(require("./subcommands/eightBall.command.js"));
var import_fastType = __toESM(require("./subcommands/fastType.command.js"));
var import_guessTheNumber = __toESM(require("./subcommands/guessTheNumber.command.js"));
var import_guessThePokemon = __toESM(require("./subcommands/guessThePokemon.command.js"));
var import_rockPaperScissors = __toESM(require("./subcommands/rockPaperScissors.command.js"));
var import_wouldYouRather = __toESM(require("./subcommands/wouldYouRather.command.js"));
var import_command = require("../../core/command.js");
var game_command_default = (0, import_command.defineCommand)({
  name: "game",
  description: "Something to play.",
  category: "games",
  subcommands: [
    (0, import_command.asSubcommand)(import_eightBall.default),
    (0, import_command.asSubcommand)(import_fastType.default, ["fasttype"]),
    (0, import_command.asSubcommand)(import_guessTheNumber.default, ["guessnumber"]),
    (0, import_command.asSubcommand)(import_guessThePokemon.default, ["pokemon", "guesspokemon"]),
    (0, import_command.asSubcommand)(import_rockPaperScissors.default),
    (0, import_command.asSubcommand)(import_wouldYouRather.default, ["wyr"])
  ]
});
//# sourceMappingURL=game.command.js.map