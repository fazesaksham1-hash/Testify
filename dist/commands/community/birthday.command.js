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
var birthday_command_exports = {};
__export(birthday_command_exports, {
  default: () => birthday_command_default
});
module.exports = __toCommonJS(birthday_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_birthdays = require("../../lib/birthdays/index.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_shared = require("@testify/shared");
var birthday_command_default = (0, import_command.defineCommand)({
  name: import_birthdays.BIRTHDAY_COMMAND,
  description: "Shares your birthday with this server, or sets up birthday posts.",
  category: "community",
  guildOnly: true,
  subcommands: [
    {
      name: "set",
      description: "Shares your birthday with this server: the day and month, never the year.",
      private: true,
      options: [
        // A birthday is personal, so neither the operator's logs nor the analytics ever hold it.
        {
          name: "day",
          description: "The day of the month.",
          type: "integer",
          required: true,
          min: 1,
          max: 31,
          unlogged: true
        },
        {
          name: "month",
          description: "The month.",
          type: "integer",
          required: true,
          choices: import_shared.MONTHS.map((name, index) => ({ name, value: index + 1 })),
          unlogged: true
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const shared = await (0, import_birthdays.setOwnBirthday)(
          guild.id,
          interaction.user,
          interaction.options.getInteger("day", true),
          interaction.options.getInteger("month", true)
        );
        const settings = await (0, import_birthdays.readBirthdaySettings)(guild);
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "community",
              title: "\u{1F382} Birthday shared",
              description: [
                `This server will wish you a happy birthday on **${(0, import_birthdays.dayMonth)(shared.day, shared.month)}**. Only the day and month are kept.`,
                settings.enabled ? `It is posted in <#${settings.channelId ?? ""}>, in UTC.` : "This server has not turned birthday posts on yet, so nothing is posted until it does.",
                "Take it back at any time with `/birthday remove`."
              ].join("\n")
            })
          ]
        });
      }
    },
    {
      name: "remove",
      description: "Takes your birthday back from this server.",
      private: true,
      async run(interaction) {
        await (0, import_birthdays.removeOwnBirthday)((0, import_command.inGuild)(interaction).id, interaction.user.id);
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "community",
              title: "Birthday removed",
              description: "This server no longer knows your birthday."
            })
          ]
        });
      }
    },
    {
      name: "list",
      description: "Shows the birthdays coming up in this server.",
      aliases: ["birthdays"],
      private: true,
      async run(interaction) {
        const overview = await (0, import_birthdays.readBirthdayOverview)((0, import_command.inGuild)(interaction));
        const lines = overview.upcoming.slice(0, 10).map((entry) => `**${(0, import_birthdays.dayMonth)(entry.day, entry.month)}** \xB7 <@${entry.userId}>`);
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "community",
              title: "\u{1F382} Coming up",
              description: lines.length === 0 ? "Nobody has shared a birthday with this server yet. Share yours with `/birthday set`." : lines.join("\n")
            })
          ],
          allowedMentions: { parse: [] }
        });
      }
    },
    {
      name: "settings",
      description: "Turns birthday posts on or off, and chooses where they go.",
      private: true,
      permissions: [import_discord.PermissionFlagsBits.ManageGuild],
      async run(interaction) {
        const overview = await (0, import_birthdays.readBirthdayOverview)((0, import_command.inGuild)(interaction));
        await (0, import_discord2.reply)(interaction, (0, import_birthdays.birthdaySettingsPanel)(overview, overview.shared, interaction.user.id));
      }
    }
  ]
});
//# sourceMappingURL=birthday.command.js.map