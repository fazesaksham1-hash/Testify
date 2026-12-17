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
var play_command_exports = {};
__export(play_command_exports, {
  default: () => play_command_default
});
module.exports = __toCommonJS(play_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_music = require("../../lib/music/index.js");
const typeahead = new import_music.TrackTypeahead();
var play_command_default = (0, import_command.defineCommand)({
  name: "play",
  description: "Plays a track, or adds it to the queue.",
  category: "music",
  aliases: ["p"],
  guildOnly: true,
  botPermissions: [import_discord.PermissionFlagsBits.Connect, import_discord.PermissionFlagsBits.Speak],
  options: [
    {
      name: "query",
      description: "A link to play, or something to search for.",
      type: "string",
      required: true,
      autocomplete: true,
      maxLength: 500
    },
    { name: "next", description: "Put it straight after the current track.", type: "boolean" }
  ],
  async run(interaction, client) {
    const guild = (0, import_command.inGuild)(interaction);
    const channel = (0, import_music.voiceChannelOf)((0, import_command.asMember)(interaction));
    const query = (0, import_music.requestedQuery)(interaction.options.getString("query", true));
    await interaction.deferReply();
    const { session, note } = await (0, import_music.queueRequest)({
      guild,
      client,
      channel,
      query,
      requestedBy: interaction.user.id,
      next: interaction.options.getBoolean("next") === true
    });
    await (0, import_music.showPanel)(interaction, session, note);
  },
  async autocomplete(interaction, client) {
    await typeahead.answer(interaction, client);
  }
});
//# sourceMappingURL=play.command.js.map