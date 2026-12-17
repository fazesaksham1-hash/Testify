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
var levelPanel_util_exports = {};
__export(levelPanel_util_exports, {
  isLevelTab: () => isLevelTab,
  levelPanel: () => levelPanel
});
module.exports = __toCommonJS(levelPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_levelling = require("./levelling.constants.js");
var import_levelling3 = require("./levelling.util.js");
const TAB_LABELS = {
  overview: "Overview",
  boosts: "XP boosts",
  rewards: "Role rewards",
  ignores: "Ignored"
};
function isLevelTab(value) {
  return import_levelling.LEVEL_TABS.includes(value);
}
function control(action, state, ownerId, ...args) {
  return (0, import_button.customId)(import_levelling.LEVEL_PANEL_ID, action, state.tab, ...args, ownerId);
}
function tabRow(state, ownerId) {
  return (0, import_components.row)(
    ...import_levelling.LEVEL_TABS.map(
      (tab) => (0, import_components.button)({
        id: (0, import_button.customId)(import_levelling.LEVEL_PANEL_ID, "tab", tab, ownerId),
        label: TAB_LABELS[tab],
        style: tab === state.tab ? import_discord.ButtonStyle.Primary : import_discord.ButtonStyle.Secondary,
        disabled: tab === state.tab
      })
    )
  );
}
function heading(state) {
  const status = state.config.enabled ? "\u{1F7E2} On" : "\u{1F534} Off";
  return `## \u{1F4C8} Levelling \u2014 ${TAB_LABELS[state.tab]}
-# ${status} \xB7 ${state.config.boosts.length} boost roles \xB7 ${state.config.rewards.length} rewards`;
}
function overview(state, ownerId) {
  const { config } = state;
  const where = config.levelUpChannelId === null ? "wherever they were talking" : `<#${config.levelUpChannelId}>`;
  return [
    (0, import_containers.text)(
      config.enabled ? `Members earn XP for talking.
Level-ups are announced **${config.announce ? `in ${where}` : "nowhere \u2014 announcements are off"}**.` : "Levelling is off. Nobody is earning XP.\n-# Turn it on below; everything else can be set up afterwards."
    ),
    (0, import_containers.divider)(),
    (0, import_containers.text)("**Announcement channel**\n-# Leave it unset to reply wherever they were talking."),
    (0, import_components.row)(
      (0, import_components.channelSelect)({
        id: control("channel", state, ownerId),
        placeholder: "Announce level-ups in\u2026",
        disabled: !config.enabled || !config.announce,
        ...config.levelUpChannelId !== null ? { defaultChannelIds: [config.levelUpChannelId] } : {}
      })
    ),
    (0, import_components.row)(
      (0, import_components.button)({
        id: control("toggle", state, ownerId),
        label: config.enabled ? "Turn off" : "Turn on",
        style: config.enabled ? import_discord.ButtonStyle.Danger : import_discord.ButtonStyle.Success
      }),
      (0, import_components.button)({
        id: control("announce", state, ownerId),
        label: config.announce ? "Silence level-ups" : "Announce level-ups",
        disabled: !config.enabled
      }),
      (0, import_components.button)({
        id: control("here", state, ownerId),
        label: "Announce in chat",
        disabled: !config.enabled || !config.announce || config.levelUpChannelId === null
      }),
      (0, import_components.button)({
        id: control("reset", state, ownerId),
        label: "Reset everything",
        style: import_discord.ButtonStyle.Danger,
        disabled: !config.enabled && config.boosts.length === 0 && config.rewards.length === 0
      })
    )
  ];
}
function boosts(state, ownerId) {
  const { config } = state;
  const parts = [
    (0, import_containers.text)(
      config.boosts.length === 0 ? `Pick roles that should earn XP faster. Up to ${import_levelling3.LEVEL_LIMITS.maxBoosts}.
-# A member with several boost roles gets the best one, not all of them multiplied together.` : "Press a multiplier to change it. Deselect a role in the menu to stop it boosting."
    )
  ];
  if (config.boosts.length > 0) {
    parts.push((0, import_containers.divider)());
    for (const boost of config.boosts) {
      parts.push(
        (0, import_containers.sectionWithButton)(
          `<@&${boost.roleId}> \u2014 **\xD7${boost.multiplier}** XP`,
          (0, import_components.button)({
            id: control("cycle", state, ownerId, boost.roleId),
            label: `\xD7${boost.multiplier}`,
            style: import_discord.ButtonStyle.Primary
          })
        )
      );
    }
  }
  parts.push(
    (0, import_containers.divider)(),
    (0, import_containers.text)("**Boost roles**\n-# What is ticked earns extra XP. Deselect a role to stop boosting it."),
    (0, import_components.row)(
      (0, import_components.roleSelect)({
        id: control("boost-roles", state, ownerId),
        placeholder: "Which roles earn bonus XP\u2026",
        minValues: 0,
        maxValues: import_levelling3.LEVEL_LIMITS.maxBoosts,
        defaultRoleIds: config.boosts.map((boost) => boost.roleId)
      })
    )
  );
  return parts;
}
function rewards(state, ownerId) {
  const { config } = state;
  const parts = [
    (0, import_containers.text)(
      config.rewards.length === 0 ? `Hand out a role when someone reaches a level. Up to ${import_levelling3.LEVEL_LIMITS.maxRewards}.
-# Pick a role below and it will ask which level.` : config.stackRewards ? "Members keep every reward they have earned." : "Members keep only their highest reward; lower ones are taken back."
    )
  ];
  if (config.rewards.length > 0) {
    parts.push((0, import_containers.divider)());
    for (const reward of config.rewards) {
      parts.push(
        (0, import_containers.sectionWithButton)(
          `**Level ${reward.level}** \u2192 <@&${reward.roleId}>`,
          (0, import_components.button)({
            id: control("unreward", state, ownerId, reward.level),
            label: "Remove",
            style: import_discord.ButtonStyle.Danger
          })
        )
      );
    }
  }
  parts.push(
    (0, import_containers.divider)(),
    (0, import_containers.text)("**Add a reward**\n-# Pick a role and I will ask which level earns it."),
    (0, import_components.row)(
      (0, import_components.roleSelect)({
        id: control("reward-role", state, ownerId),
        placeholder: "Give a role at a certain level\u2026",
        disabled: config.rewards.length >= import_levelling3.LEVEL_LIMITS.maxRewards
      })
    ),
    (0, import_components.row)(
      (0, import_components.button)({
        id: control("stack", state, ownerId),
        label: config.stackRewards ? "Keep only the highest" : "Keep every reward",
        disabled: config.rewards.length === 0
      })
    )
  );
  return parts;
}
function ignores(state, ownerId) {
  const { config } = state;
  return [
    (0, import_containers.text)(
      "Channels and roles that earn no XP at all.\n-# Useful for a spam channel, a bot-commands channel, or a muted role."
    ),
    (0, import_containers.divider)(),
    (0, import_containers.text)(
      config.ignoredChannelIds.length === 0 ? "**Ignored channels**\n-# None \u2014 every channel earns XP." : `**Ignored channels**
${config.ignoredChannelIds.map((id) => `<#${id}>`).join(" ")}`
    ),
    (0, import_components.row)(
      (0, import_components.channelSelect)({
        id: control("ignore-channels", state, ownerId),
        placeholder: "Channels that earn no XP\u2026",
        minValues: 0,
        maxValues: import_levelling3.LEVEL_LIMITS.maxIgnoredChannels,
        defaultChannelIds: config.ignoredChannelIds
      })
    ),
    (0, import_containers.divider)({ spacer: true }),
    (0, import_containers.text)(
      config.ignoredRoleIds.length === 0 ? "**Ignored roles**\n-# None \u2014 every member earns XP." : `**Ignored roles**
${config.ignoredRoleIds.map((id) => `<@&${id}>`).join(" ")}`
    ),
    (0, import_components.row)(
      (0, import_components.roleSelect)({
        id: control("ignore-roles", state, ownerId),
        placeholder: "Roles that earn no XP\u2026",
        minValues: 0,
        maxValues: import_levelling3.LEVEL_LIMITS.maxIgnoredRoles,
        defaultRoleIds: config.ignoredRoleIds
      })
    )
  ];
}
const TABS = {
  overview,
  boosts,
  rewards,
  ignores
};
function levelPanel(state, ownerId) {
  const parts = [(0, import_containers.text)(heading(state))];
  if (state.note !== void 0) parts.push((0, import_containers.text)(`-# ${state.note}`));
  parts.push((0, import_containers.divider)(), ...TABS[state.tab](state, ownerId), (0, import_containers.divider)(), tabRow(state, ownerId));
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "levelling", parts })));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  isLevelTab,
  levelPanel
});
//# sourceMappingURL=levelPanel.util.js.map