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
var poll_command_exports = {};
__export(poll_command_exports, {
  default: () => poll_command_default
});
module.exports = __toCommonJS(poll_command_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_polls = require("../../lib/polls/index.js");
var poll_command_default = (0, import_command.defineCommand)({
  name: import_polls.POLL_COMMAND,
  description: "Posts a poll people vote on.",
  category: "community",
  guildOnly: true,
  cooldown: 30 * import_constants.SECOND_MS,
  permissions: [import_discord.PermissionFlagsBits.SendPolls],
  botPermissions: [import_discord.PermissionFlagsBits.SendPolls],
  options: [
    {
      name: "question",
      description: "What you are asking.",
      type: "string",
      required: true,
      maxLength: import_polls.POLL_LIMITS.maxQuestion
    },
    {
      name: "answers",
      description: `${String(import_polls.POLL_LIMITS.minAnswers)} to ${String(import_polls.POLL_LIMITS.maxAnswers)} answers, separated by ${import_polls.ANSWER_SEPARATOR}, like Yes ${import_polls.ANSWER_SEPARATOR} No.`,
      type: "string",
      required: true
    },
    {
      name: "hours",
      description: `How long it stays open, in hours. ${String(import_polls.POLL_LIMITS.defaultHours)} unless you say.`,
      type: "integer",
      min: import_polls.POLL_LIMITS.minHours,
      max: import_polls.POLL_LIMITS.maxHours
    },
    { name: "multiple", description: "Let people pick more than one answer.", type: "boolean" }
  ],
  async run(interaction) {
    await (0, import_discord2.reply)(
      interaction,
      (0, import_polls.pollMessage)({
        question: interaction.options.getString("question", true),
        answers: interaction.options.getString("answers", true),
        hours: interaction.options.getInteger("hours"),
        multiple: interaction.options.getBoolean("multiple")
      })
    );
  }
});
//# sourceMappingURL=poll.command.js.map