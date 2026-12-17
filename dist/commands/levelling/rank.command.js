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
var rank_command_exports = {};
__export(rank_command_exports, {
  default: () => rank_command_default
});
module.exports = __toCommonJS(rank_command_exports);
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_Premium = require("../../database/models/Premium.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_canvas = require("../../lib/canvas/index.js");
var import_discord = require("../../lib/discord/index.js");
var import_levelling = require("../../lib/levelling/index.js");
var rank_command_default = (0, import_command.defineCommand)({
  name: "rank",
  description: "Shows your level and rank in this server.",
  category: "levelling",
  aliases: ["level", "xp"],
  guildOnly: true,
  options: [{ name: "user", description: "Whose rank to check. Defaults to you.", type: "user" }],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const active = await (0, import_Premium.isPremiumActive)(guild.id);
    if (!active) {
      throw new import_errors.UserFacingError(
        "\u{1F451} **Velox Premium Required!**\nRank cards and the **Levelling System** are only available for Premium servers. Run `/premium` to upgrade!"
      );
    }
    const target = interaction.options.getUser("user") ?? interaction.user;
    const record = await (0, import_levelRepository.getUserLevel)(guild.id, target.id);
    if (!record) throw new import_errors.UserFacingError(`${target.username} has not earned any XP here yet.`);
    await interaction.deferReply();
    const [rank, settings, member] = await Promise.all([
      (0, import_levelRepository.getRank)(guild.id, target.id),
      (0, import_levelRepository.getLevelSettings)(guild.id),
      guild.members.fetch(target.id).catch(() => null)
    ]);
    const config = (0, import_levelling.normaliseSettings)(settings);
    const progress = (0, import_levelling.progressOf)(record.xp, record.level);
    const card = await (0, import_canvas.renderRankCard)({
      displayName: member?.displayName ?? target.displayName,
      avatarUrl: (member ?? target).displayAvatarURL({ extension: "png", size: 256 }),
      level: record.level,
      rank,
      xp: record.xp,
      progress: progress.progress,
      needed: progress.needed,
      multiplier: member === null ? 1 : (0, import_levelling.multiplierFor)(config, [...member.roles.cache.keys()])
    });
    await (0, import_discord.reply)(interaction, { files: [card] });
  }
});
//# sourceMappingURL=rank.command.js.map