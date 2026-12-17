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
var music_command_exports = {};
__export(music_command_exports, {
  default: () => music_command_default
});
module.exports = __toCommonJS(music_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_music = require("../../lib/music/index.js");
var import_settings = require("../../lib/settings/index.js");
const SYSTEM_ACTIONS = { enable: "enable", disable: "disable", roles: "roles" };
function sessionOf(interaction) {
  const guild = (0, import_command.inGuild)(interaction);
  const session = (0, import_music.requireSession)(guild);
  (0, import_music.sameChannelAs)(session, (0, import_command.asMember)(interaction));
  return session;
}
var music_command_default = (0, import_settings.recordsSettings)(
  ["music.update"],
  (0, import_command.defineCommand)({
    name: "music",
    description: "Controls the player.",
    category: "music",
    guildOnly: true,
    async autocomplete(interaction) {
      const typed = interaction.options.getFocused().trim().toLowerCase();
      const guildId = interaction.guildId;
      const settings = guildId === null ? null : await (0, import_music.readMusicSettings)(guildId);
      const state = settings === null ? "" : settings.enabled ? " (it is on)" : " (it is off)";
      const chosen = settings === null ? 0 : settings.djRoleIds.length;
      const offered = [
        { name: `Turn the music system on${state}`, value: SYSTEM_ACTIONS.enable },
        { name: `Turn the music system off${state}`, value: SYSTEM_ACTIONS.disable },
        {
          name: chosen === 0 ? "Choose who may use it (anybody can now)" : `Choose who may use it (${String(chosen)} roles)`,
          value: SYSTEM_ACTIONS.roles
        }
      ];
      await interaction.respond(offered.filter((choice) => choice.value.startsWith(typed)));
    },
    subcommands: [
      {
        name: "queue",
        description: "Shows what is playing and what is next.",
        aliases: ["q"],
        options: [{ name: "page", description: "Which page of the queue.", type: "integer", min: 1 }],
        async run(interaction) {
          const session = sessionOf(interaction);
          const page = (interaction.options.getInteger("page") ?? 1) - 1;
          await (0, import_music.showPanel)(interaction, session, void 0, page);
        }
      },
      {
        name: "nowplaying",
        description: "Shows the track that is playing.",
        aliases: ["np"],
        async run(interaction) {
          const session = sessionOf(interaction);
          const track = (0, import_music.currentTrack)(session.queue);
          if (track === null) throw new import_errors.UserFacingError("Nothing is playing.");
          await (0, import_music.showPanel)(interaction, session);
        }
      },
      {
        name: "skip",
        description: "Skips the current track.",
        aliases: ["s"],
        async run(interaction) {
          const session = sessionOf(interaction);
          await (0, import_music.showPanel)(interaction, session, (0, import_music.skipTrack)(session));
        }
      },
      {
        name: "pause",
        description: "Pauses playback.",
        async run(interaction) {
          const session = sessionOf(interaction);
          await (0, import_music.showPanel)(interaction, session, (0, import_music.pausePlayer)(session));
        }
      },
      {
        name: "resume",
        description: "Resumes playback.",
        async run(interaction) {
          const session = sessionOf(interaction);
          await (0, import_music.showPanel)(interaction, session, (0, import_music.resumePlayer)(session));
        }
      },
      {
        name: "stop",
        description: "Stops playing and clears the queue.",
        async run(interaction) {
          const session = sessionOf(interaction);
          await (0, import_music.showPanel)(interaction, session, (0, import_music.stopPlayer)(session));
        }
      },
      {
        name: "loop",
        description: "Repeats the track, the queue, or nothing.",
        options: [
          {
            name: "mode",
            description: "What to repeat.",
            type: "string",
            required: true,
            choices: import_music.LOOP_MODES.map((mode) => ({ name: mode, value: mode }))
          }
        ],
        async run(interaction) {
          const session = sessionOf(interaction);
          const mode = import_music.LOOP_MODES.find((one) => one === interaction.options.getString("mode", true)) ?? "off";
          await (0, import_music.showPanel)(interaction, session, (0, import_music.loopPlayer)(session, mode));
        }
      },
      {
        name: "shuffle",
        description: "Shuffles what has not played yet.",
        async run(interaction) {
          const session = sessionOf(interaction);
          await (0, import_music.showPanel)(interaction, session, (0, import_music.shufflePlayer)(session));
        }
      },
      {
        name: "remove",
        description: "Removes one track from the queue.",
        options: [
          { name: "position", description: "Its number in the queue.", type: "integer", required: true, min: 1 }
        ],
        async run(interaction) {
          const session = sessionOf(interaction);
          const offset = interaction.options.getInteger("position", true);
          const at = session.queue.index + offset;
          const track = session.queue.tracks[at];
          if (track === void 0) throw new import_errors.UserFacingError("There is no track at that position.");
          session.queue = (0, import_music.removeAt)(session.queue, at);
          await (0, import_music.showPanel)(interaction, session, `Removed **${track.title}**.`);
        }
      },
      {
        name: "clear",
        description: "Clears everything after the current track.",
        async run(interaction) {
          const session = sessionOf(interaction);
          const removed = (0, import_music.upcomingPage)(session.queue, 0, Number.MAX_SAFE_INTEGER).entries.length;
          session.queue = (0, import_music.clearUpcoming)(session.queue);
          await (0, import_music.showPanel)(interaction, session, `Cleared **${String(removed)}** queued tracks.`);
        }
      },
      {
        name: "volume",
        description: "Sets how loud the player is.",
        aliases: ["vol"],
        options: [
          {
            name: "percent",
            description: "0 to 200. 100 is the track's own level; the player starts at 50.",
            type: "integer",
            min: import_music.MIN_VOLUME,
            max: import_music.MAX_VOLUME
          }
        ],
        async run(interaction) {
          const session = sessionOf(interaction);
          const wanted = interaction.options.getInteger("percent");
          if (wanted === null) {
            await (0, import_music.showPanel)(interaction, session, `Volume is **${String(session.volume)}%**.`);
            return;
          }
          await (0, import_music.showPanel)(interaction, session, (0, import_music.setPlayerVolume)(session, wanted));
        }
      },
      {
        name: import_music.MUSIC_SYSTEM_SUBCOMMAND,
        private: true,
        description: "Turns the music system on or off, and picks who may use it.",
        permissions: [import_discord.PermissionFlagsBits.ManageGuild],
        options: [
          {
            name: "action",
            description: "Leave it out to open the settings panel.",
            type: "string",
            autocomplete: true
          }
        ],
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const action = interaction.options.getString("action");
          if (action === null || action === SYSTEM_ACTIONS.roles) {
            await (0, import_discord2.reply)(interaction, (0, import_music.musicSystemPanel)(await (0, import_music.readMusicSettings)(guild.id), interaction.user.id));
            return;
          }
          if (action !== SYSTEM_ACTIONS.enable && action !== SYSTEM_ACTIONS.disable) {
            throw new import_errors.UserFacingError("Pick one of the options the box offers \u2014 `enable`, `disable` or `roles`.");
          }
          const enabled = action === SYSTEM_ACTIONS.enable;
          const settings = await (0, import_music.applyMusicSettings)(guild.id, { enabled }, interaction.user.id);
          await (0, import_discord2.reply)(
            interaction,
            (0, import_music.musicSystemPanel)(settings, interaction.user.id, enabled ? "Music is on." : "Music is off.")
          );
        }
      },
      {
        name: "leave",
        description: "Stops and leaves the voice channel.",
        aliases: ["disconnect", "dc"],
        async run(interaction) {
          const session = sessionOf(interaction);
          session.destroy();
          await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)("Left the voice channel and cleared the queue.")] });
        }
      },
      {
        name: "status",
        private: true,
        description: "Shows where music comes from, and which players the host has installed.",
        async run(interaction, client) {
          const lines = (0, import_music.statusLines)((0, import_music.musicBinaries)(client));
          await (0, import_discord2.reply)(interaction, { content: [...lines, (0, import_music.sourcesLine)(await (0, import_music.readMusicSources)())].join("\n") });
        }
      }
    ]
  })
);
//# sourceMappingURL=music.command.js.map