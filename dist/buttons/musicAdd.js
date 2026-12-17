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
var musicAdd_exports = {};
__export(musicAdd_exports, {
  default: () => musicAdd_default
});
module.exports = __toCommonJS(musicAdd_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_checks = require("../core/checks.js");
var import_errors = require("../core/errors.js");
var import_discord2 = require("../lib/discord/index.js");
var import_music = require("../lib/music/index.js");
const QUERY_FIELD = "query";
async function requireMusicAccess(interaction, client) {
  if (!interaction.inCachedGuild()) throw new import_errors.UserFacingError("This only works inside a server.");
  const { guild, member } = interaction;
  const refusal = await (0, import_checks.checkMusicControl)(client, { userId: interaction.user.id, guildId: guild.id, member });
  if (refusal !== null) throw new import_errors.UserFacingError((0, import_checks.refusalText)(refusal));
  (0, import_music.voiceChannelOf)(member);
  const session = (0, import_music.findSession)(guild.id);
  if (session !== null) (0, import_music.sameChannelAs)(session, member);
  return member;
}
var musicAdd_default = (0, import_button.defineButton)({
  id: import_music.MUSIC_ADD_ID,
  async run(interaction, { client, action }) {
    if (action === "open" && interaction.isButton()) {
      await requireMusicAccess(interaction, client);
      await interaction.showModal(
        (0, import_discord2.modalForm)({
          id: import_music.MUSIC_ADD_ID,
          action: "submit",
          title: "Add to the queue",
          fields: [
            {
              id: QUERY_FIELD,
              label: "A link, or what to search for",
              placeholder: "Artist and title, or a YouTube or SoundCloud link",
              maxLength: 500
            }
          ]
        })
      );
      return;
    }
    if (action !== "submit" || !interaction.isModalSubmit()) return;
    const member = await requireMusicAccess(interaction, client);
    const query = (0, import_music.requestedQuery)(interaction.fields.getTextInputValue(QUERY_FIELD));
    const guild = interaction.guild;
    if (guild === null) return;
    await interaction.deferReply({ flags: import_discord.MessageFlags.Ephemeral });
    const { session, note } = await (0, import_music.queueRequest)({
      guild,
      client,
      channel: (0, import_music.voiceChannelOf)(member),
      query,
      requestedBy: interaction.user.id,
      next: false
    });
    await session.refreshPanel();
    await interaction.editReply({ embeds: [(0, import_discord2.successEmbed)(note)] });
  }
});
//# sourceMappingURL=musicAdd.js.map