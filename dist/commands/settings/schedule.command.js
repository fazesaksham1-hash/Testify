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
var schedule_command_exports = {};
__export(schedule_command_exports, {
  default: () => schedule_command_default
});
module.exports = __toCommonJS(schedule_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_scheduledMessages = require("../../lib/scheduledMessages/index.js");
var import_shared = require("@testify/shared");
const isRepeat = (value) => import_shared.SCHEDULE_REPEATS.includes(value);
var schedule_command_default = (0, import_command.defineCommand)({
  name: import_scheduledMessages.SCHEDULE_COMMAND,
  description: "Posts a message later, once or every day or week.",
  category: "settings",
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  subcommands: [
    {
      name: "add",
      description: "Schedules a message, like /schedule add channel:#news in:2h repeat:once message:Hello.",
      private: true,
      // The message is last so a prefix run can write it without quotes.
      options: [
        { name: "channel", description: "Where to post it.", type: "channel", required: true },
        { name: "in", description: "How long from now, like 30m, 2h or 3d.", type: "string", required: true },
        {
          name: "repeat",
          description: "Once, or every day or week from then.",
          type: "string",
          required: true,
          choices: import_shared.SCHEDULE_REPEATS.map((repeat) => ({ name: import_scheduledMessages.REPEAT_LABELS[repeat], value: repeat }))
        },
        {
          name: "message",
          description: "What to post. Nobody it mentions is pinged.",
          type: "string",
          required: true,
          maxLength: import_shared.SCHEDULE_LIMITS.maxMessage
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const repeat = interaction.options.getString("repeat", true);
        const schedule = await (0, import_scheduledMessages.addSchedule)(
          guild,
          {
            channelId: interaction.options.getChannel("channel", true).id,
            message: interaction.options.getString("message", true),
            repeat: isRepeat(repeat) ? repeat : "once",
            nextAt: (0, import_scheduledMessages.postIn)(interaction.options.getString("in", true))
          },
          interaction.user.id
        );
        await (0, import_discord2.reply)(interaction, (0, import_scheduledMessages.scheduleEditor)({ schedule, note: "Scheduled." }, interaction.user.id));
      }
    },
    {
      name: "list",
      description: "Shows the scheduled messages, and changes or deletes them.",
      aliases: ["schedules"],
      private: true,
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        await (0, import_discord2.reply)(interaction, (0, import_scheduledMessages.scheduleHub)((await (0, import_scheduledMessages.readSchedules)(guild)).messages, interaction.user.id));
      }
    }
  ]
});
//# sourceMappingURL=schedule.command.js.map