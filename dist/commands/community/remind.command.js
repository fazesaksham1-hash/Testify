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
var remind_command_exports = {};
__export(remind_command_exports, {
  default: () => remind_command_default
});
module.exports = __toCommonJS(remind_command_exports);
var import_command = require("../../core/command.js");
var import_reminderRepository = require("../../database/repositories/reminderRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_reminders = require("../../lib/reminders/index.js");
var remind_command_default = (0, import_command.defineCommand)({
  name: "remind",
  description: "Reminds you of something later.",
  category: "community",
  subcommands: [
    {
      name: "me",
      description: "Sets a reminder, like /remind me in:2h about:check the oven.",
      aliases: ["remindme"],
      private: true,
      options: [
        { name: "in", description: "How long from now, like 10m, 2h or 3d.", type: "string", required: true },
        {
          name: "about",
          description: "What to remind you of.",
          type: "string",
          required: true,
          maxLength: import_reminders.REMINDER_LIMITS.maxText,
          unlogged: true
        }
      ],
      async run(interaction) {
        const reminder = await (0, import_reminders.setReminder)({
          userId: interaction.user.id,
          guildId: interaction.guildId,
          channelId: interaction.guildId === null ? null : interaction.channel?.id ?? null,
          when: interaction.options.getString("in", true),
          about: interaction.options.getString("about", true)
        });
        await (0, import_discord.reply)(interaction, (0, import_reminders.reminderConfirm)(reminder, interaction.user.id));
      }
    },
    {
      name: "list",
      description: "Shows your reminders, and cancels any of them.",
      aliases: ["reminders"],
      private: true,
      async run(interaction) {
        await (0, import_discord.reply)(interaction, (0, import_reminders.reminderList)(await (0, import_reminderRepository.listReminders)(interaction.user.id), 0, interaction.user.id));
      }
    }
  ]
});
//# sourceMappingURL=remind.command.js.map