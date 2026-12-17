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
var settingsPanel_util_exports = {};
__export(settingsPanel_util_exports, {
  parseRange: () => parseRange,
  parseWholeNumber: () => parseWholeNumber,
  settingsPanel: () => settingsPanel,
  statusValue: () => statusValue
});
module.exports = __toCommonJS(settingsPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_embeds = require("../discord/embeds.util.js");
function settingsPanel(options) {
  const rows = [];
  for (let index = 0; index < options.actions.length; index += 5) {
    rows.push(
      (0, import_components.row)(
        ...options.actions.slice(index, index + 5).map(
          (action) => (0, import_components.button)({
            id: (0, import_button.customId)(options.id, action.action, ...options.args ?? []),
            label: action.label,
            style: action.style ?? import_discord.ButtonStyle.Secondary,
            ...action.emoji !== void 0 ? { emoji: action.emoji } : {},
            ...action.disabled !== void 0 ? { disabled: action.disabled } : {}
          })
        )
      )
    );
  }
  return {
    embeds: [
      (0, import_embeds.embed)({
        category: options.category,
        title: options.title,
        ...options.description !== void 0 ? { description: options.description } : {},
        fields: options.fields.map((field) => ({
          name: field.label,
          value: field.value,
          inline: field.inline ?? true
        })),
        ...options.footer !== void 0 ? { footer: options.footer } : {}
      })
    ],
    components: options.disabled === true ? (0, import_components.disableAll)(rows) : rows
  };
}
function statusValue(enabled) {
  return enabled ? "\u{1F7E2} Enabled" : "\u{1F534} Disabled";
}
function parseWholeNumber(raw, label, bounds) {
  const value = Number(raw.trim().replace(/[,_\s]/g, ""));
  if (!Number.isInteger(value)) return { ok: false, reason: `**${label}** has to be a whole number.` };
  if (value < bounds.min || value > bounds.max) {
    return { ok: false, reason: `**${label}** has to be between ${bounds.min} and ${bounds.max}.` };
  }
  return { ok: true, value };
}
function parseRange(raw, labels, bounds) {
  const min = parseWholeNumber(raw.min, labels.min, bounds);
  const max = parseWholeNumber(raw.max, labels.max, bounds);
  if (!min.ok || !max.ok) {
    return { ok: false, problems: [min, max].flatMap((part) => part.ok ? [] : [part.reason]) };
  }
  if (min.value > max.value) return { ok: false, problems: [labels.order] };
  return { ok: true, min: min.value, max: max.value };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  parseRange,
  parseWholeNumber,
  settingsPanel,
  statusValue
});
//# sourceMappingURL=settingsPanel.util.js.map