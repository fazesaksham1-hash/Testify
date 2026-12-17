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
var work_command_exports = {};
__export(work_command_exports, {
  default: () => work_command_default
});
module.exports = __toCommonJS(work_command_exports);
var import_node_crypto = require("node:crypto");
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_tuningRepository = require("../../database/repositories/tuningRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var import_format = require("../../lib/format/index.js");
var import_shared = require("@testify/shared");
const SCENARIOS = [
  "You covered a shift and nobody noticed you were on your phone.",
  "You fixed the coffee machine and everyone treated you like a hero.",
  "You finished a rush job ahead of schedule.",
  "You cleared the backlog and got a small bonus.",
  "You worked a double and regret nothing."
];
var work_command_default = (0, import_command.defineCommand)({
  name: "work",
  description: "Works a shift for money.",
  category: "economy",
  private: true,
  guildOnly: true,
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const account = await (0, import_economyRepository.getOrCreateAccount)(guild.id, interaction.user.id);
    const now = Date.now();
    if (account.lastWorked !== null) {
      const readyAt = account.lastWorked.getTime() + import_constants.ECONOMY_COOLDOWNS.work;
      if (now < readyAt) {
        throw new import_errors.UserFacingError(`You are still tired. Try again in **${(0, import_format.formatDuration)(readyAt - now)}**.`);
      }
    }
    if (!await (0, import_economyRepository.claimCooldown)(guild.id, interaction.user.id, "work", account.lastWorked, new Date(now))) {
      throw new import_errors.UserFacingError("You have only just started a shift.");
    }
    const job = (0, import_economy.findJob)(account.job.toLowerCase().replace(/\s+/g, "_"));
    const base = job?.basePay ?? (0, import_node_crypto.randomInt)(import_constants.ECONOMY.workMinPay, import_constants.ECONOMY.workMaxPay + 1);
    const bonus = Math.floor(base * 0.1 * account.jobLevel);
    const pay = (0, import_shared.atRate)(base + bonus, (await (0, import_tuningRepository.getTuning)(guild.id)).payRate);
    await (0, import_economyRepository.adjustWallet)(guild.id, interaction.user.id, pay);
    await (0, import_economyRepository.incrementCounters)(guild.id, interaction.user.id, { worked: 1, hoursWorked: 1 });
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "economy",
          title: `${job?.emoji ?? "\u{1F4BC}"} ${job?.name ?? "Odd jobs"}`,
          description: `${SCENARIOS[(0, import_node_crypto.randomInt)(SCENARIOS.length)]}

You earned **${(0, import_format.formatNumber)(pay)}**.`,
          fields: [
            { name: "Base pay", value: (0, import_format.formatNumber)(base), inline: true },
            { name: "Level bonus", value: (0, import_format.formatNumber)(bonus), inline: true },
            { name: "Next shift", value: (0, import_format.discordTime)(now + import_constants.ECONOMY_COOLDOWNS.work, "R"), inline: true }
          ]
        })
      ]
    });
  }
});
//# sourceMappingURL=work.command.js.map