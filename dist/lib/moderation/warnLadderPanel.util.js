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
var warnLadderPanel_util_exports = {};
__export(warnLadderPanel_util_exports, {
  warnLadderPanel: () => warnLadderPanel
});
module.exports = __toCommonJS(warnLadderPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_moderation = require("./moderation.constants.js");
var import_warnActions = require("./warnActions.util.js");
var import_shared = require("@testify/shared");
function warnLadderPanel(ladder, userId, note) {
  const { steps } = ladder;
  const parts = [
    (0, import_containers.text)("## \u2696\uFE0F Warning punishments"),
    (0, import_containers.text)(
      [
        ...note === void 0 ? [] : [`-# ${note}`],
        steps.length === 0 ? "No punishments are set, so a warning is only a warning. Add a step to start." : "What each warning does to the member. Past the last step, the last one repeats."
      ].join("\n")
    ),
    (0, import_containers.divider)()
  ];
  steps.forEach((step, index) => {
    const number = index + 1;
    parts.push(
      (0, import_components.row)(
        (0, import_components.select)({
          id: (0, import_button.customId)(import_moderation.WARN_LADDER_ID, "set", String(index), userId),
          options: import_shared.WARN_STEP_CHOICES.map(
            (choice) => (0, import_components.option)({
              label: `Warning ${String(number)} \xB7 ${(0, import_warnActions.stepLabel)(choice)}`,
              value: (0, import_shared.stepValue)(choice),
              selected: (0, import_shared.stepValue)(choice) === (0, import_shared.stepValue)(step)
            })
          )
        })
      )
    );
  });
  if (steps.length > 0) parts.push((0, import_containers.divider)());
  parts.push(
    (0, import_components.row)(
      (0, import_components.select)({
        id: (0, import_button.customId)(import_moderation.WARN_LADDER_ID, "expiry", userId),
        options: [null, ...import_shared.WARN_EXPIRY_DAYS].map(
          (days) => (0, import_components.option)({
            label: (0, import_warnActions.expiryLabel)(days),
            value: days === null ? "never" : String(days),
            selected: days === ladder.expireAfterDays
          })
        )
      })
    )
  );
  parts.push(
    (0, import_components.row)(
      (0, import_components.button)({
        id: (0, import_button.customId)(import_moderation.WARN_LADDER_ID, "add", userId),
        label: "Add a step",
        emoji: "\u2795",
        style: import_discord.ButtonStyle.Secondary,
        disabled: steps.length >= import_shared.WARN_LIMITS.maxSteps
      }),
      (0, import_components.button)({
        id: (0, import_button.customId)(import_moderation.WARN_LADDER_ID, "pop", userId),
        label: "Remove the last step",
        emoji: "\u{1F5D1}\uFE0F",
        style: import_discord.ButtonStyle.Danger,
        disabled: steps.length === 0
      })
    )
  );
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "moderation", parts }));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  warnLadderPanel
});
//# sourceMappingURL=warnLadderPanel.util.js.map