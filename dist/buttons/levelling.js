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
var levelling_exports = {};
__export(levelling_exports, {
  default: () => levelling_default
});
module.exports = __toCommonJS(levelling_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_levelRepository = require("../database/repositories/levelRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_levelling = require("../lib/levelling/index.js");
var import_roles = require("../lib/roles/index.js");
var import_settings = require("../lib/settings/index.js");
async function currentConfig(guildId) {
  return (0, import_levelling.normaliseSettings)(await (0, import_levelRepository.getLevelSettings)(guildId));
}
async function persist(guildId, config) {
  await (0, import_levelRepository.saveLevelSettings)(guildId, {
    isDisabled: !config.enabled,
    boosts: config.boosts,
    rewards: config.rewards,
    stackRewards: config.stackRewards,
    levelUpChannelId: config.levelUpChannelId,
    announce: config.announce,
    ignoredChannelIds: config.ignoredChannelIds,
    ignoredRoleIds: config.ignoredRoleIds
  });
}
var levelling_default = (0, import_settings.recordsSettings)(
  ["levelling.update"],
  (0, import_button.defineButton)({
    id: import_levelling.LEVEL_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      if (interaction.guild === null) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change the levelling settings.");
      }
      const guildId = interaction.guild.id;
      const ownerId = interaction.user.id;
      const [first] = context.args;
      const tab = first !== void 0 && (0, import_levelling.isLevelTab)(first) ? first : "overview";
      const config = await currentConfig(guildId);
      const refuseReward = async (roleId) => {
        const guild = interaction.guild;
        const member = guild === null ? null : await guild.members.fetch(ownerId).catch(() => null);
        if (guild === null || member === null) throw new import_errors.UserFacingError("I could not find you in this server.");
        const problem = (0, import_roles.chooserProblem)(member, roleId, guild);
        if (problem !== null) throw new import_errors.UserFacingError(problem);
      };
      const show = async (next, note) => {
        const state = { tab, config: next, ...note !== void 0 ? { note } : {} };
        await (0, import_discord2.redrawPanel)(interaction, (0, import_levelling.levelPanel)(state, ownerId));
      };
      const save = async (next, note) => {
        await persist(guildId, next);
        await show(next, note);
      };
      switch (context.action) {
        case "tab":
          await show(config);
          return;
        case "toggle":
          await save(
            { ...config, enabled: !config.enabled },
            config.enabled ? "Levelling is off. XP already earned is kept." : "Levelling is on."
          );
          return;
        case "announce":
          await save({ ...config, announce: !config.announce }, config.announce ? "Level-ups are silent." : void 0);
          return;
        case "here":
          await save({ ...config, levelUpChannelId: null }, "Level-ups are announced wherever the member was talking.");
          return;
        case "reset": {
          await (0, import_levelRepository.deleteLevelSettings)(guildId);
          await show(await currentConfig(guildId), "Configuration cleared. Earned XP is untouched.");
          return;
        }
        case "channel": {
          const channelId = await (0, import_discord2.pickedChannelId)(interaction, interaction.guild);
          if (channelId === null) return;
          await save({ ...config, levelUpChannelId: channelId });
          return;
        }
        case "boost-roles": {
          if (!interaction.isRoleSelectMenu()) return;
          const chosen = interaction.values;
          const boosts = chosen.map(
            (roleId) => config.boosts.find((boost) => boost.roleId === roleId) ?? { roleId, multiplier: 2 }
          );
          await save({ ...config, boosts: boosts.slice(0, import_levelling.LEVEL_LIMITS.maxBoosts) });
          return;
        }
        case "cycle": {
          const [, roleId] = context.args;
          if (roleId === void 0) return;
          const boost = config.boosts.find((entry) => entry.roleId === roleId);
          if (boost === void 0) throw new import_errors.UserFacingError("That role is not boosting any more. Reopen the panel.");
          await save({ ...config, boosts: (0, import_levelling.withBoost)(config.boosts, roleId, (0, import_levelling.nextMultiplier)(boost.multiplier)) });
          return;
        }
        case "reward-role": {
          if (!interaction.isRoleSelectMenu()) return;
          const [roleId] = interaction.values;
          if (roleId === void 0) return;
          await refuseReward(roleId);
          await interaction.showModal(
            (0, import_discord2.modalForm)({
              id: import_levelling.LEVEL_PANEL_ID,
              action: "reward-level",
              args: [tab, roleId, ownerId],
              title: "Give this role at which level?",
              fields: [
                {
                  id: "level",
                  label: `Level (1 to ${import_levelling.LEVEL_LIMITS.maxRewardLevel})`,
                  placeholder: "10",
                  maxLength: 3
                }
              ]
            })
          );
          return;
        }
        case "reward-level": {
          if (!interaction.isModalSubmit()) return;
          const [, roleId] = context.args;
          if (roleId === void 0) return;
          await refuseReward(roleId);
          const parsed = (0, import_settings.parseWholeNumber)(interaction.fields.getTextInputValue("level"), "Level", {
            min: 1,
            max: import_levelling.LEVEL_LIMITS.maxRewardLevel
          });
          if (!parsed.ok) throw new import_errors.UserFacingError(parsed.reason);
          const rewards = (0, import_levelling.withReward)(config.rewards, parsed.value, roleId);
          if (rewards === config.rewards) {
            throw new import_errors.UserFacingError(`You already have ${import_levelling.LEVEL_LIMITS.maxRewards} rewards. Remove one first.`);
          }
          await save({ ...config, rewards }, `<@&${roleId}> is now given at level ${parsed.value}.`);
          return;
        }
        case "unreward": {
          const [, level] = context.args;
          const target = Number.parseInt(level ?? "", 10);
          if (Number.isNaN(target)) return;
          await save({ ...config, rewards: config.rewards.filter((reward) => reward.level !== target) });
          return;
        }
        case "stack":
          await save(
            { ...config, stackRewards: !config.stackRewards },
            config.stackRewards ? "Members will keep only their highest reward from now on." : "Members will keep every reward they earn."
          );
          return;
        case "ignore-channels": {
          if (!interaction.isChannelSelectMenu()) return;
          await save({ ...config, ignoredChannelIds: interaction.values.slice(0, import_levelling.LEVEL_LIMITS.maxIgnoredChannels) });
          return;
        }
        case "ignore-roles": {
          if (!interaction.isRoleSelectMenu()) return;
          await save({ ...config, ignoredRoleIds: interaction.values.slice(0, import_levelling.LEVEL_LIMITS.maxIgnoredRoles) });
          return;
        }
        default:
          return;
      }
    }
  })
);
//# sourceMappingURL=levelling.js.map