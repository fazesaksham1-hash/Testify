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
var components_util_exports = {};
__export(components_util_exports, {
  button: () => button,
  channelSelect: () => channelSelect,
  confirmRow: () => confirmRow,
  disableAll: () => disableAll,
  linkButton: () => linkButton,
  modalForm: () => modalForm,
  navRow: () => navRow,
  option: () => option,
  quickAmountRow: () => quickAmountRow,
  roleSelect: () => roleSelect,
  row: () => row,
  select: () => select,
  selectRow: () => selectRow,
  userSelect: () => userSelect
});
module.exports = __toCommonJS(components_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_button = require("../../core/button.js");
var import_format = require("../format/format.util.js");
const CAPS = { buttonLabel: 80, placeholder: 150, optionText: 100, modalText: 45, inputPlaceholder: 100 };
function button(options) {
  const builder = new import_discord.ButtonBuilder().setCustomId(options.id).setStyle(options.style ?? import_discord.ButtonStyle.Secondary).setDisabled(options.disabled ?? false);
  if (options.label !== void 0) builder.setLabel((0, import_format.truncate)(options.label, CAPS.buttonLabel));
  if (options.emoji !== void 0) builder.setEmoji(options.emoji);
  return builder;
}
function linkButton(label, url, emoji) {
  const builder = new import_discord.ButtonBuilder().setStyle(import_discord.ButtonStyle.Link).setLabel((0, import_format.truncate)(label, CAPS.buttonLabel)).setURL(url);
  if (emoji !== void 0) builder.setEmoji(emoji);
  return builder;
}
function row(...components) {
  return new import_discord.ActionRowBuilder().addComponents(...components);
}
function selectRow(menu) {
  return new import_discord.ActionRowBuilder().addComponents(menu);
}
function select(options) {
  const builder = new import_discord.StringSelectMenuBuilder().setCustomId(options.id).addOptions(...options.options).setMinValues(options.minValues ?? 1).setMaxValues(options.maxValues ?? 1).setDisabled(options.disabled ?? false);
  if (options.placeholder !== void 0) builder.setPlaceholder((0, import_format.truncate)(options.placeholder, CAPS.placeholder));
  return builder;
}
function channelSelect(options) {
  const builder = new import_discord.ChannelSelectMenuBuilder().setCustomId(options.id).setChannelTypes(options.channelTypes ?? [import_discord.ChannelType.GuildText, import_discord.ChannelType.GuildAnnouncement]).setDisabled(options.disabled ?? false).setMinValues(options.minValues ?? 1).setMaxValues(options.maxValues ?? 1);
  if (options.placeholder !== void 0) builder.setPlaceholder((0, import_format.truncate)(options.placeholder, CAPS.placeholder));
  if (options.defaultChannelIds !== void 0) builder.setDefaultChannels(options.defaultChannelIds);
  return builder;
}
function roleSelect(options) {
  const builder = new import_discord.RoleSelectMenuBuilder().setCustomId(options.id).setDisabled(options.disabled ?? false).setMinValues(options.minValues ?? 1).setMaxValues(options.maxValues ?? 1);
  if (options.placeholder !== void 0) builder.setPlaceholder((0, import_format.truncate)(options.placeholder, CAPS.placeholder));
  if (options.defaultRoleIds !== void 0) builder.setDefaultRoles(options.defaultRoleIds);
  return builder;
}
function userSelect(options) {
  const builder = new import_discord.UserSelectMenuBuilder().setCustomId(options.id).setMinValues(1).setMaxValues(1);
  if (options.placeholder !== void 0) builder.setPlaceholder((0, import_format.truncate)(options.placeholder, CAPS.placeholder));
  return builder;
}
function option(config) {
  const builder = new import_discord.StringSelectMenuOptionBuilder().setLabel((0, import_format.truncate)(config.label, CAPS.optionText)).setValue(config.value).setDefault(config.selected ?? false);
  if (config.description !== void 0) builder.setDescription((0, import_format.truncate)(config.description, CAPS.optionText));
  if (config.emoji !== void 0) builder.setEmoji(config.emoji);
  return builder;
}
function confirmRow(id, action, ownerId, ...args) {
  return row(
    button({ id: (0, import_button.customId)(id, `${action}-yes`, ...args, ownerId), label: "Confirm", style: import_discord.ButtonStyle.Success }),
    button({ id: (0, import_button.customId)(id, `${action}-no`, ...args, ownerId), label: "Cancel", style: import_discord.ButtonStyle.Danger })
  );
}
function navRow(id, page, total, ownerId, key = "-") {
  const atStart = page <= 0;
  const atEnd = page >= total - 1;
  const goto = (slot, target) => (0, import_button.customId)(id, "goto", key, target, slot, ownerId);
  return row(
    button({ id: goto("first", 0), emoji: import_theme.theme.emoji.first, disabled: atStart }),
    button({ id: goto("prev", Math.max(0, page - 1)), emoji: import_theme.theme.emoji.previous, disabled: atStart }),
    button({
      id: (0, import_button.customId)(id, "noop", key, page, "at", ownerId),
      label: `${page + 1} / ${Math.max(1, total)}`,
      disabled: true
    }),
    button({ id: goto("next", Math.min(total - 1, page + 1)), emoji: import_theme.theme.emoji.next, disabled: atEnd }),
    button({ id: goto("last", Math.max(0, total - 1)), emoji: import_theme.theme.emoji.last, disabled: atEnd })
  );
}
function disableAll(rows) {
  for (const actionRow of rows) {
    for (const component of actionRow.components) {
      if (component instanceof import_discord.ButtonBuilder && component.data.style !== import_discord.ButtonStyle.Link) component.setDisabled(true);
      else if (component instanceof import_discord.StringSelectMenuBuilder) component.setDisabled(true);
    }
  }
  return rows;
}
function quickAmountRow(id, action, max, ownerId, format = String) {
  const quarter = Math.floor(max * 0.25);
  const half = Math.floor(max * 0.5);
  const amount = (slot, value) => (0, import_button.customId)(id, action, value, slot, ownerId);
  return row(
    button({ id: amount("quarter", quarter), label: `25% \u2014 ${format(quarter)}`, disabled: quarter <= 0 }),
    button({ id: amount("half", half), label: `50% \u2014 ${format(half)}`, disabled: half <= 0 }),
    button({
      id: amount("all", max),
      label: `All \u2014 ${format(max)}`,
      style: import_discord.ButtonStyle.Success,
      disabled: max <= 0
    }),
    button({ id: (0, import_button.customId)(id, `${action}-custom`, ownerId), label: "Custom\u2026", style: import_discord.ButtonStyle.Secondary })
  );
}
function modalForm(options) {
  const modal = new import_discord.ModalBuilder().setCustomId((0, import_button.customId)(options.id, options.action, ...options.args ?? [])).setTitle((0, import_format.truncate)(options.title, CAPS.modalText));
  modal.addLabelComponents(
    options.fields.map((field) => {
      const input = new import_discord.TextInputBuilder().setCustomId(field.id).setStyle(field.paragraph === true ? import_discord.TextInputStyle.Paragraph : import_discord.TextInputStyle.Short).setRequired(field.required ?? true);
      if (field.placeholder !== void 0) input.setPlaceholder((0, import_format.truncate)(field.placeholder, CAPS.inputPlaceholder));
      if (field.maxLength !== void 0) input.setMaxLength(field.maxLength);
      if (field.value !== void 0 && field.value !== "") input.setValue(field.value);
      return new import_discord.LabelBuilder().setLabel((0, import_format.truncate)(field.label, CAPS.modalText)).setTextInputComponent(input);
    })
  );
  return modal;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  button,
  channelSelect,
  confirmRow,
  disableAll,
  linkButton,
  modalForm,
  navRow,
  option,
  quickAmountRow,
  roleSelect,
  row,
  select,
  selectRow,
  userSelect
});
//# sourceMappingURL=components.util.js.map