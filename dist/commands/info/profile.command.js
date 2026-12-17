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
var profile_command_exports = {};
__export(profile_command_exports, {
  default: () => profile_command_default
});
module.exports = __toCommonJS(profile_command_exports);
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_profileRepository = require("../../database/repositories/profileRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_info = require("../../lib/info/index.js");
var import_shared = require("@testify/shared");
const PROBLEM_TEXT = {
  profanity: import_strings.strings.generic.profanity,
  birthday: "Write the birthday as a real date, `YYYY-MM-DD`, no later than today."
};
var profile_command_default = (0, import_command.defineCommand)({
  name: "profile",
  description: "Views and edits your public profile.",
  category: "info",
  private: true,
  subcommands: [
    {
      name: "view",
      description: "Look at a profile.",
      options: [{ name: "user", description: "Whose profile. Defaults to you.", type: "user" }],
      async run(interaction) {
        const target = interaction.options.getUser("user") ?? interaction.user;
        const profile = await (0, import_profileRepository.getProfile)(target.id);
        if (!profile) throw new import_errors.UserFacingError(`${target.username} has not set up a profile yet.`);
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.embed)({
              category: "info",
              title: `${target.displayName}'s profile`,
              description: profile.about,
              fields: [
                { name: "Favourite song", value: profile.favouriteSong, inline: true },
                { name: "Favourite game", value: profile.favouriteGame ?? "Not set", inline: true },
                { name: "Hobbies", value: profile.hobbies ?? "Not set", inline: true },
                {
                  name: "Birthday",
                  value: profile.birthday !== null ? (0, import_format.discordTime)(profile.birthday, "D") : "Not set",
                  inline: true
                },
                { name: "Profile created", value: (0, import_format.discordTime)(profile.createdAt, "R"), inline: true }
              ],
              thumbnail: target.displayAvatarURL({ size: 512 })
            })
          ]
        });
      }
    },
    {
      name: "set",
      description: "Create or update your profile.",
      options: [
        {
          name: "about",
          description: "A short bio.",
          type: "string",
          required: true,
          maxLength: import_shared.PROFILE_LIMITS.about
        },
        {
          name: "favourite-song",
          description: "Your favourite song.",
          type: "string",
          required: true,
          maxLength: import_shared.PROFILE_LIMITS.favouriteSong
        },
        {
          name: "favourite-game",
          description: "Your favourite game.",
          type: "string",
          maxLength: import_shared.PROFILE_LIMITS.favouriteGame
        },
        { name: "hobbies", description: "What you do for fun.", type: "string", maxLength: import_shared.PROFILE_LIMITS.hobbies },
        { name: "birthday", description: "Your birthday, as YYYY-MM-DD.", type: "string" }
      ],
      async run(interaction) {
        const parsed = import_shared.profileBody.safeParse({
          about: interaction.options.getString("about", true),
          favouriteSong: interaction.options.getString("favourite-song", true),
          favouriteGame: interaction.options.getString("favourite-game"),
          hobbies: interaction.options.getString("hobbies"),
          birthday: interaction.options.getString("birthday")
        });
        if (!parsed.success) throw new import_errors.UserFacingError("Write a bio and a favourite song, each within its limit.");
        const problem = (0, import_info.profileProblem)(parsed.data);
        if (problem !== null) throw new import_errors.UserFacingError(PROBLEM_TEXT[problem]);
        await (0, import_info.saveOwnProfile)(interaction.user.id, parsed.data);
        await (0, import_discord.reply)(interaction, {
          embeds: [(0, import_discord.successEmbed)("Your profile has been saved.")]
        });
      }
    },
    {
      name: "delete",
      description: "Delete your profile.",
      async run(interaction) {
        const removed = await (0, import_profileRepository.deleteProfile)(interaction.user.id);
        if (!removed) throw new import_errors.UserFacingError("You do not have a profile to delete.");
        await (0, import_discord.reply)(interaction, {
          embeds: [(0, import_discord.successEmbed)("Your profile has been deleted.")]
        });
      }
    }
  ]
});
//# sourceMappingURL=profile.command.js.map