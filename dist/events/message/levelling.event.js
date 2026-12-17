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
var levelling_event_exports = {};
__export(levelling_event_exports, {
  default: () => levelling_event_default
});
module.exports = __toCommonJS(levelling_event_exports);
var import_node_crypto = require("node:crypto");
var import_constants = require("../../config/constants.js");
var import_theme = require("../../config/theme.js");
var import_message = require("../../core/message.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_tuningRepository = require("../../database/repositories/tuningRepository.js");
var import_bot = require("../../lib/bot/index.js");
var import_levelling = require("../../lib/levelling/index.js");
var import_shared = require("@testify/shared");
const CONGRATULATIONS = [
  "Congratulations {user}, you reached level **{level}**!",
  "{user} just hit level **{level}**. Nice work!",
  "Well done {user} \u2014 level **{level}**!",
  "{user} levelled up to **{level}**!"
];
var levelling_event_default = (0, import_message.defineMessageHandler)({
  name: "levelling",
  order: 40,
  async run(message, client) {
    if (!message.guild || message.member === null) return;
    const config = (0, import_levelling.normaliseSettings)(await (0, import_levelRepository.getLevelSettings)(message.guild.id));
    const roleIds = [...message.member.roles.cache.keys()];
    if (!(0, import_levelling.earnsXp)(config, message.channelId, roleIds)) return;
    const tuning = await (0, import_tuningRepository.getTuning)(message.guild.id);
    const base = (0, import_node_crypto.randomInt)(import_constants.LEVELLING.xpPerMessageMin, import_constants.LEVELLING.xpPerMessageMax + 1) * (0, import_levelling.multiplierFor)(config, roleIds);
    const amount = (0, import_shared.atRate)(base, tuning.xpRate);
    const result = await (0, import_levelRepository.awardXp)(message.guild.id, message.author.id, amount, tuning.xpCooldownSeconds * 1e3);
    if (!result?.levelledUp) return;
    (0, import_bot.recordAction)(client, "level_up", message.guild.id);
    const level = result.record.level;
    await (0, import_levelling.applyLevelRewards)(message.member, config, level, client.logger);
    if (!config.announce) return;
    const target = config.levelUpChannelId === null ? message.channel : await client.channels.fetch(config.levelUpChannelId).catch(() => null);
    if (!target?.isTextBased() || !target.isSendable()) return;
    const template = CONGRATULATIONS[(0, import_node_crypto.randomInt)(CONGRATULATIONS.length)];
    await target.send({
      content: `${import_theme.theme.emoji.confetti} ${template.replace("{user}", `<@${message.author.id}>`).replace("{level}", String(level))}`,
      allowedMentions: { users: [message.author.id] }
    });
  }
});
//# sourceMappingURL=levelling.event.js.map