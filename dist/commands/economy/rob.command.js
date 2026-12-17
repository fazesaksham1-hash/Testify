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
var rob_command_exports = {};
__export(rob_command_exports, {
  default: () => rob_command_default
});
module.exports = __toCommonJS(rob_command_exports);
var import_constants = require("../../config/constants.js");
var import_strings = require("../../config/strings.js");
var import_theme = require("../../config/theme.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_tuningRepository = require("../../database/repositories/tuningRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var import_format = require("../../lib/format/index.js");
function robberyEmbed(robber, target, told, nextTry) {
  return (0, import_discord2.embed)({
    colour: told.colour,
    author: { name: robber.username, iconURL: robber.displayAvatarURL() },
    title: told.title,
    description: told.line,
    thumbnail: target.displayAvatarURL(),
    fields: [
      { name: "Target", value: `<@${target.id}> \xB7 **@${(0, import_format.escapeMarkdown)(target.username)}**`, inline: true },
      { name: "Result", value: told.result, inline: true },
      ...told.wallet === null ? [] : [{ name: "Your wallet", value: (0, import_format.formatNumber)(told.wallet), inline: true }],
      { name: "Next try", value: (0, import_format.discordTime)(nextTry, "R"), inline: true }
    ]
  });
}
var rob_command_default = (0, import_command.defineCommand)({
  name: "rob",
  description: "Tries to rob another member's wallet.",
  category: "economy",
  guildOnly: true,
  options: [{ name: "user", description: "Who to rob.", type: "user", required: true }],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const target = interaction.options.getUser("user", true);
    if (!(await (0, import_tuningRepository.getTuning)(guild.id)).robbing) {
      throw new import_errors.UserFacingError("Robbing is switched off in this server.");
    }
    if (target.id === interaction.user.id) throw new import_errors.UserFacingError(import_strings.strings.economy.selfTarget);
    if (target.bot) throw new import_errors.UserFacingError(import_strings.strings.economy.botTarget);
    const account = await (0, import_economyRepository.getOrCreateAccount)(guild.id, interaction.user.id);
    const now = Date.now();
    if (account.lastRobbed !== null) {
      const readyAt = account.lastRobbed.getTime() + import_constants.ECONOMY_COOLDOWNS.rob;
      if (now < readyAt) {
        throw new import_errors.UserFacingError(`Lay low for **${(0, import_format.formatDuration)(readyAt - now)}** first.`);
      }
    }
    const victim = await (0, import_economyRepository.findAccount)(guild.id, target.id);
    if (!victim) throw new import_errors.UserFacingError(import_strings.strings.economy.targetNoAccount(target.username));
    if (victim.wallet < import_constants.ECONOMY.robMinTargetWallet) {
      throw new import_errors.UserFacingError(`${target.username} does not have enough on them to be worth robbing.`);
    }
    if (!await (0, import_economyRepository.claimCooldown)(guild.id, interaction.user.id, "rob", account.lastRobbed, new Date(now))) {
      throw new import_errors.UserFacingError("You are already in the middle of a robbery.");
    }
    const nextTry = now + import_constants.ECONOMY_COOLDOWNS.rob;
    const name = `**${(0, import_format.escapeMarkdown)(target.displayName)}**`;
    const send = async (told) => {
      await (0, import_discord2.reply)(interaction, {
        embeds: [robberyEmbed(interaction.user, target, told, nextTry)],
        allowedMentions: { parse: [] }
      });
    };
    const padlocked = await (0, import_economyRepository.removeInventoryItem)(guild.id, target.id, "padlock", 1);
    if (padlocked) {
      await (0, import_economyRepository.incrementCounters)(guild.id, interaction.user.id, { robberyFailed: 1 });
      await send({
        title: `\u{1F512} ${target.displayName}'s padlock held`,
        line: `You went for ${name}'s wallet, but their padlock held. It broke in the process, so next time it will not.`,
        result: "Nothing taken, nothing lost",
        colour: import_theme.theme.colours.warning,
        wallet: null
      });
      return;
    }
    const plan = (0, import_economy.planRobbery)({ robber: account.wallet, target: victim.wallet });
    const line = (amount) => plan.line.replaceAll("{target}", name).replaceAll("{amount}", (0, import_format.formatNumber)(amount));
    if (plan.rule.success) {
      const taken = await (0, import_economyRepository.debitWallet)(guild.id, target.id, plan.amount);
      if (!taken) throw new import_errors.UserFacingError(`${target.username} emptied their wallet before you got there.`);
      const after = await (0, import_economyRepository.adjustWallet)(guild.id, interaction.user.id, plan.amount);
      await (0, import_economyRepository.incrementCounters)(guild.id, interaction.user.id, { robberySuccess: 1 });
      await send({
        title: `\u{1F4B0} You robbed ${target.displayName}`,
        line: line(plan.amount),
        result: `+${(0, import_format.formatNumber)(plan.amount)}`,
        colour: import_theme.theme.colours.success,
        wallet: after.wallet
      });
      return;
    }
    const paid = plan.amount > 0 ? await (0, import_economyRepository.debitWallet)(guild.id, interaction.user.id, plan.amount) : null;
    const lost = paid === null ? 0 : plan.amount;
    if (lost > 0 && plan.rule.toTarget === true) await (0, import_economyRepository.adjustWallet)(guild.id, target.id, lost);
    await (0, import_economyRepository.incrementCounters)(guild.id, interaction.user.id, { robberyFailed: 1 });
    await send({
      title: `\u{1F6A8} Your robbery of ${target.displayName} failed`,
      line: lost > 0 || plan.amount === 0 ? line(lost) : `${line(0)}
-# Your wallet was already empty, so it cost you nothing.`,
      result: lost > 0 ? `\u2212${(0, import_format.formatNumber)(lost)}${plan.rule.toTarget === true ? ` to ${target.displayName}` : ""}` : "Nothing lost",
      colour: lost > 0 ? import_theme.theme.colours.error : import_theme.theme.colours.warning,
      wallet: paid?.wallet ?? null
    });
  }
});
//# sourceMappingURL=rob.command.js.map