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
var prefixCommands_event_exports = {};
__export(prefixCommands_event_exports, {
  default: () => prefixCommands_event_default
});
module.exports = __toCommonJS(prefixCommands_event_exports);
var import_instance = require("../../config/instance.js");
var import_brand = require("../../core/brand.js");
var import_checks = require("../../core/checks.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_message = require("../../core/message.js");
var import_prefix = require("../../core/prefix.js");
var import_prefixRepository = require("../../database/repositories/prefixRepository.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord = require("../../lib/discord/index.js");
var import_notices = require("../../lib/notices/index.js");
var import_shared = require("@testify/shared");
var prefixCommands_event_default = (0, import_message.defineMessageHandler)({
  name: "prefixCommands",
  order: 10,
  async run(message, client) {
    const botId = client.user?.id;
    if (botId === void 0) return;
    const config = message.guild === null ? { prefix: (0, import_instance.instanceConfig)().defaultPrefix, isEnabled: true } : await (0, import_prefixRepository.getPrefixConfig)(message.guild.id);
    if (!config.isEnabled) return;
    const prefix = config.prefix;
    const parsed = (0, import_prefix.parseMessage)(message.content, prefix, botId);
    if (parsed === null) return;
    const [name = parsed.name, subcommand] = (client.aliases.get(parsed.name) ?? parsed.name).split(" ");
    const args = subcommand === void 0 ? parsed.args : [subcommand, ...parsed.args];
    const lowered = name.toLowerCase();
    if ((0, import_shared.commandIsOff)(client.featuresOff, lowered, args[0]?.toLowerCase())) {
      (0, import_bot.recordRefusal)(client, lowered, "feature_off", "prefix", message.guildId);
      const refusal2 = (0, import_language.say)((0, import_language.readerLanguage)({ guild: message.guild }), "featureOff", { bot: (0, import_brand.botName)() });
      await (0, import_discord.replyTemporarily)(client, message, (0, import_discord.refusalEmbed)(refusal2));
      return true;
    }
    const command = client.commands.get(name);
    if (!command) return;
    client.logger.debug({ command: command.name, user: message.author.id }, "[PREFIX] Running a prefix command.");
    const interaction = new import_prefix.PrefixInteraction(message, command, args);
    await interaction.options.prepare();
    const refusal = await (0, import_checks.checkCommand)(interaction, command, client);
    if (refusal !== null) {
      (0, import_bot.recordRefusal)(client, command.name, refusal.reason, "prefix", message.guildId);
      await (0, import_discord.replyTemporarily)(client, message, (0, import_discord.refusalEmbed)(refusal.failure));
      return true;
    }
    const started = Date.now();
    const { ok, error } = await (0, import_errors.runCommand)(interaction, command, client);
    const durationMs = Date.now() - started;
    (0, import_bot.recordCommandTime)(durationMs, ok);
    (0, import_bot.logCommandUse)(client, interaction, command, {
      surface: "prefix",
      ok,
      durationMs,
      channelId: message.guild === null ? null : message.channelId,
      prefix,
      typed: `${parsed.prefix ?? `@${client.user?.username ?? "mention"} `}${parsed.name}`
    });
    (0, import_bot.recordPrefixRun)(client, message, {
      command: command.name,
      subcommand: (0, import_command.chosenSubcommand)(interaction, command),
      options: (0, import_command.givenOptions)(interaction, command),
      durationMs,
      ok,
      error
    });
    (0, import_notices.mentionNoticesAfterCommand)(
      message.author.id,
      client.logger,
      (unread) => (0, import_discord.replyTemporarily)(client, message, (0, import_notices.noticeHint)(unread, `${prefix}${import_notices.NOTICE_COMMAND}`))
    );
    return true;
  }
});
//# sourceMappingURL=prefixCommands.event.js.map