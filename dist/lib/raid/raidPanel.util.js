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
var raidPanel_util_exports = {};
__export(raidPanel_util_exports, {
  raidPanel: () => raidPanel
});
module.exports = __toCommonJS(raidPanel_util_exports);
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_raid = require("./raid.constants.js");
var import_raidActions = require("./raidActions.util.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_shared = require("@testify/shared");
const minutes = (count) => count === 1 ? "minute" : `${String(count)} minutes`;
function warnings(raid) {
  const rows = [];
  if (raid.minAccountAgeMinutes > 0 && !raid.canHold) {
    rows.push({ label: "\u26A0\uFE0F I cannot hold anybody back", value: "Give me the Moderate Members permission." });
  }
  if (raid.alertChannelId !== null && !raid.canSend) {
    rows.push({
      label: "\u26A0\uFE0F I cannot post alerts there",
      value: "Let me send messages in that channel, or pick another."
    });
  }
  if (!raid.canPing) {
    rows.push({
      label: "\u26A0\uFE0F That role will not be pinged",
      value: "Make it mentionable, or give me Mention Everyone."
    });
  }
  return rows;
}
function raidPanel(raid, ownerId, note) {
  const status = raid.enabled ? `${(0, import_settingsScreen.statusDot)(true)} \u2014 new joins are being watched.` : (0, import_shared.raidHasWork)(raid) ? `${(0, import_settingsScreen.statusDot)(false)} \u2014 nothing is being watched yet.` : `${(0, import_settingsScreen.statusDot)(false)} \u2014 set a minimum account age or pick an alert channel, then turn it on.`;
  return (0, import_containers.withoutPings)(
    (0, import_settingsScreen.settingsScreen)({
      id: import_raid.RAID_PANEL_ID,
      ownerId,
      category: "moderation",
      title: "\u{1F6E1}\uFE0F Raid protection",
      status,
      ...note !== void 0 ? { note } : {},
      rows: [
        {
          label: "Minimum account age",
          value: raid.minAccountAgeMinutes === 0 ? "Off \u2014 nobody is held back." : `Accounts newer than **${(0, import_raidActions.ageWords)(raid.minAccountAgeMinutes)}** are timed out until they are old enough, and told why.`,
          action: { action: "age", label: "Edit" }
        },
        {
          label: "Spike alert",
          value: raid.alertChannelId === null ? `Pick a channel below to be told when **${String(raid.spikeJoins)}** members join within a ${minutes(raid.spikeMinutes)}.` : `Posted in <#${raid.alertChannelId}> when **${String(raid.spikeJoins)}** members join within a ${minutes(raid.spikeMinutes)}${raid.pingRoleId === null ? "" : `, pinging <@&${raid.pingRoleId}>`}.`,
          action: { action: "spike", label: "Edit" }
        },
        ...warnings(raid)
      ],
      pickers: [
        {
          label: "Alerts go to",
          hint: "Where a spike and each held account are reported. Leave it empty for no alerts.",
          control: (0, import_components.row)(
            (0, import_components.channelSelect)({
              id: (0, import_button.customId)(import_raid.RAID_PANEL_ID, "channel", ownerId),
              placeholder: "Channel for alerts\u2026",
              minValues: 0,
              ...raid.alertChannelId === null ? {} : { defaultChannelIds: [raid.alertChannelId] }
            })
          )
        },
        {
          label: "Ping on a spike",
          hint: "The only thing an alert ever pings. Leave it empty to ping nobody.",
          control: (0, import_components.row)(
            (0, import_components.roleSelect)({
              id: (0, import_button.customId)(import_raid.RAID_PANEL_ID, "role", ownerId),
              placeholder: "Staff role to ping\u2026",
              minValues: 0,
              ...raid.pingRoleId === null ? {} : { defaultRoleIds: [raid.pingRoleId] }
            })
          )
        }
      ],
      actions: [(0, import_settingsScreen.switchAction)(raid.enabled, (0, import_shared.raidHasWork)(raid))],
      footer: "Nothing here kicks or bans. Lift a hold sooner with `/unmute`. Joins are counted in memory and never stored."
    })
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  raidPanel
});
//# sourceMappingURL=raidPanel.util.js.map