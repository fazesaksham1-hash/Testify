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
var interactionCreate_event_exports = {};
__export(interactionCreate_event_exports, {
  default: () => interactionCreate_event_default
});
module.exports = __toCommonJS(interactionCreate_event_exports);
var import_discord = require("discord.js");
var import_brand = require("../../core/brand.js");
var import_button = require("../../core/button.js");
var import_checks = require("../../core/checks.js");
var import_errors = require("../../core/errors.js");
var import_event = require("../../core/event.js");
var import_language = require("../../core/language.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_notices = require("../../lib/notices/index.js");
var import_shared = require("@testify/shared");
async function refuseSwitchedOff(interaction) {
  await interaction.reply({
    embeds: [(0, import_discord2.refusalEmbed)((0, import_language.say)((0, import_language.readerLanguage)(interaction), "featureOff", { bot: (0, import_brand.botName)() }))],
    flags: import_discord.MessageFlags.Ephemeral
  });
}
async function runContextMenu(client, interaction) {
  const menu = client.contextMenus.get(interaction.commandName);
  if (!menu) {
    if ((0, import_shared.partIsOff)(client.featuresOff, "menus", interaction.commandName)) await refuseSwitchedOff(interaction);
    return;
  }
  if (!interaction.inCachedGuild()) return;
  const refusal = await (0, import_checks.checkContextMenu)(client, interaction, menu);
  if (refusal !== null) {
    await interaction.reply({ embeds: [(0, import_discord2.refusalEmbed)(refusal)], flags: import_discord.MessageFlags.Ephemeral });
    return;
  }
  await (0, import_errors.runButton)(
    interaction,
    async () => {
      if (menu.type === "user" && interaction.isUserContextMenuCommand()) await menu.run(interaction, client);
      if (menu.type === "message" && interaction.isMessageContextMenuCommand()) await menu.run(interaction, client);
    },
    client,
    menu.name
  );
}
var interactionCreate_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.InteractionCreate,
  async run(client, interaction) {
    if (interaction.isAutocomplete()) {
      const command = client.commands.get(interaction.commandName);
      if (!command?.autocomplete) return;
      try {
        await (0, import_bot.measured)(client, interaction, async () => {
          await command.autocomplete?.(interaction, client);
        });
      } catch (error) {
        const command2 = interaction.commandName;
        if (error instanceof import_discord.DiscordAPIError && error.code === import_discord.RESTJSONErrorCodes.UnknownInteraction) {
          const ageMs = Date.now() - interaction.createdTimestamp;
          client.logger.trace({ command: command2, ageMs }, "[AUTOCOMPLETE] Answered an interaction that had already expired.");
        } else {
          client.logger.error({ err: (0, import_errors.toError)(error), command: command2 }, "[AUTOCOMPLETE_ERROR] An autocomplete failed.");
        }
      }
      return;
    }
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      const subcommand = interaction.options.getSubcommand(false);
      if ((0, import_shared.commandIsOff)(client.featuresOff, interaction.commandName, subcommand)) {
        (0, import_bot.recordRefusal)(client, interaction.commandName, "feature_off", "slash", interaction.guildId);
        await refuseSwitchedOff(interaction);
        return;
      }
      if (!command) {
        client.logger.warn(
          { command: interaction.commandName },
          "[COMMAND] Received a slash command the bot does not have. Reload Discord if it was removed."
        );
        return;
      }
      const refusal = await (0, import_checks.checkCommand)(interaction, command, client);
      if (refusal !== null) {
        (0, import_bot.recordRefusal)(client, command.name, refusal.reason, "slash", interaction.guildId);
        await interaction.reply({ embeds: [(0, import_discord2.refusalEmbed)(refusal.failure)], flags: import_discord.MessageFlags.Ephemeral });
        return;
      }
      const started = Date.now();
      const { ok } = await (0, import_errors.runCommand)(interaction, command, client);
      const durationMs = Date.now() - started;
      (0, import_bot.recordCommandTime)(durationMs, ok);
      (0, import_bot.logCommandUse)(client, interaction, command, {
        surface: "slash",
        ok,
        durationMs,
        channelId: interaction.channelId
      });
      (0, import_notices.mentionNoticesAfterCommand)(
        interaction.user.id,
        client.logger,
        (unread) => interaction.followUp({ embeds: [(0, import_notices.noticeHint)(unread, `/${import_notices.NOTICE_COMMAND}`)], flags: import_discord.MessageFlags.Ephemeral })
      );
      return;
    }
    if (interaction.isContextMenuCommand()) {
      await runContextMenu(client, interaction);
      return;
    }
    if (!interaction.isMessageComponent() && !interaction.isModalSubmit()) return;
    const { id, action, args } = (0, import_button.parseCustomId)(interaction.customId);
    const button = client.buttons.get(id);
    if (!button) {
      if ((0, import_shared.partIsOff)(client.featuresOff, "buttons", id)) await refuseSwitchedOff(interaction);
      return;
    }
    if (button.ownerOnly === true && args.at(-1) !== interaction.user.id) {
      await interaction.reply({
        embeds: [(0, import_discord2.errorEmbed)((0, import_language.say)((0, import_language.readerLanguage)(interaction), "notYours"))],
        flags: import_discord.MessageFlags.Ephemeral
      });
      return;
    }
    await (0, import_errors.runButton)(interaction, () => button.run(interaction, { client, action, args }), client, id);
  }
});
//# sourceMappingURL=interactionCreate.event.js.map