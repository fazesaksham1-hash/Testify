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
var music_exports = {};
__export(music_exports, {
  default: () => music_default
});
module.exports = __toCommonJS(music_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_music = require("../lib/music/index.js");
var import_settings = require("../lib/settings/index.js");
const NEXT_LOOP = { off: "track", track: "queue", queue: "off" };
const SYSTEM_ACTIONS = /* @__PURE__ */ new Set(["system-on", "system-off", "djroles"]);
function requireManager(member) {
  if (member.permissions.has(import_discord.PermissionFlagsBits.ManageGuild)) return;
  throw new import_errors.UserFacingError("You need the Manage Server permission to change the music system.");
}
async function runSystemAction(interaction, action) {
  if (!interaction.inCachedGuild() || !interaction.isMessageComponent()) return;
  const guild = interaction.guild;
  requireManager(interaction.member);
  let note;
  if (action === "djroles") {
    if (!interaction.isRoleSelectMenu()) return;
    const djRoleIds = interaction.values.slice(0, import_music.MUSIC_LIMITS.maxDjRoles);
    await (0, import_music.applyMusicSettings)(guild.id, { djRoleIds }, interaction.user.id);
    note = djRoleIds.length === 0 ? "Opened the player up to everybody." : "Updated the DJ roles.";
  } else {
    const enabled = action === "system-on";
    await (0, import_music.applyMusicSettings)(guild.id, { enabled }, interaction.user.id);
    note = enabled ? "Music is on." : "Music is off.";
  }
  await interaction.update((0, import_music.musicSystemPanel)(await (0, import_music.readMusicSettings)(guild.id), interaction.user.id, note));
}
var music_default = (0, import_settings.recordsSettings)(
  ["music.update"],
  (0, import_button.defineButton)({
    id: import_music.MUSIC_ID,
    ownerOnly: true,
    async run(interaction, context) {
      const guild = interaction.guild;
      if (guild === null) return;
      if (SYSTEM_ACTIONS.has(context.action)) {
        await runSystemAction(interaction, context.action);
        return;
      }
      if (!interaction.isButton() || !interaction.inCachedGuild()) return;
      const session = (0, import_music.requireSession)(guild);
      (0, import_music.sameChannelAs)(session, interaction.member);
      let note;
      let page = 0;
      switch (context.action) {
        case "pause":
          note = (0, import_music.pausePlayer)(session);
          break;
        case "resume":
          note = (0, import_music.resumePlayer)(session);
          break;
        case "previous": {
          if (session.queue.tracks.length === 0) throw new import_errors.UserFacingError("Nothing has been played yet.");
          session.previous();
          note = session.queue.index === 0 ? "Started this one again." : "Back a track.";
          break;
        }
        case "skip":
          note = (0, import_music.skipTrack)(session);
          break;
        case "stop":
          note = (0, import_music.stopPlayer)(session);
          break;
        case "loop":
          note = (0, import_music.loopPlayer)(session, NEXT_LOOP[session.queue.loop]);
          break;
        case "shuffle":
          note = (0, import_music.shufflePlayer)(session);
          break;
        case "volume":
          note = (0, import_music.setPlayerVolume)(session, (0, import_music.clampVolume)(Number(context.args.at(0))));
          break;
        case "refresh": {
          break;
        }
        case "page": {
          page = Number(context.args.at(0) ?? 0);
          break;
        }
        default:
          return;
      }
      const shown = Number.isFinite(page) ? page : 0;
      await interaction.deferUpdate();
      const { payload, cardFor } = await session.panelMessage(interaction.user.id, note, shown);
      session.rememberCard(cardFor, await interaction.editReply(payload));
      session.watchPanel({
        userId: interaction.user.id,
        page: shown,
        edit: async (payload2) => interaction.message.edit(payload2)
      });
    }
  })
);
//# sourceMappingURL=music.js.map