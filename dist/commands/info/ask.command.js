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
var ask_command_exports = {};
__export(ask_command_exports, {
  default: () => ask_command_default
});
module.exports = __toCommonJS(ask_command_exports);
var import_instance = require("../../config/instance.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_prefixRepository = require("../../database/repositories/prefixRepository.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord = require("../../lib/discord/index.js");
var import_support = require("../../lib/support/index.js");
var import_shared = require("@testify/shared");
const QUESTION_MAX = 100;
const ARTICLE_CHOICE = "article:";
const CHOICES_MAX = 25;
var ask_command_default = (0, import_command.defineCommand)({
  name: "ask",
  description: "Answers questions about the bot, its dashboard, and setting it up.",
  category: "info",
  private: true,
  aliases: ["support", "faq"],
  cooldown: 5e3,
  options: [
    {
      name: "question",
      description: "What you want to know. Pick a suggestion or type your own.",
      type: "string",
      required: true,
      maxLength: QUESTION_MAX,
      autocomplete: true,
      // The privacy notice promises a question is never kept.
      unlogged: true
    }
  ],
  async run(interaction, client) {
    const parsed = import_shared.supportQuestion.safeParse({ question: interaction.options.getString("question", true) });
    if (!parsed.success) {
      throw new import_errors.UserFacingError(
        `Ask in ${String(import_shared.SUPPORT_LIMITS.questionMin)} to ${String(QUESTION_MAX)} characters of plain text.`
      );
    }
    await interaction.deferReply();
    const prefix = interaction.guild === null ? (0, import_instance.instanceConfig)().defaultPrefix : await (0, import_prefixRepository.getPrefix)(interaction.guild.id);
    const help = (0, import_support.supportContext)(prefix);
    const desk = (0, import_support.supportDesk)(client);
    const { question } = parsed.data;
    const { reply: answer, by } = question.startsWith(ARTICLE_CHOICE) ? picked(desk, question.slice(ARTICLE_CHOICE.length), help) : await desk.answer(question, help);
    (0, import_support.countAnswer)(client, "discord", answer, by, interaction.guildId);
    await (0, import_discord.reply)(
      interaction,
      (0, import_support.supportScreen)(answer, {
        bot: help.bot,
        ownerId: interaction.user.id,
        dashboard: (0, import_bot.dashboardUrl)(client.env),
        supportServer: (0, import_instance.instanceConfig)().supportServer
      })
    );
  },
  async autocomplete(interaction, client) {
    const typed = interaction.options.getFocused().slice(0, QUESTION_MAX);
    const links = (0, import_support.supportDesk)(client).suggest(typed, (0, import_support.supportContext)((0, import_instance.instanceConfig)().defaultPrefix), CHOICES_MAX);
    const choices = links.map((link) => ({ name: (0, import_support.suggestionName)(link), value: `${ARTICLE_CHOICE}${link.id}` }));
    if (typed.trim().length >= import_shared.SUPPORT_LIMITS.questionMin) {
      choices.unshift({ name: (0, import_support.choiceName)(`\u{1F50E} Ask: ${typed.trim()}`), value: typed.trim() });
    }
    await interaction.respond(choices.slice(0, CHOICES_MAX));
  }
});
function picked(desk, id, help) {
  return { reply: { answer: desk.article(id, help), related: desk.relatedTo(id, help) }, by: "picked" };
}
//# sourceMappingURL=ask.command.js.map