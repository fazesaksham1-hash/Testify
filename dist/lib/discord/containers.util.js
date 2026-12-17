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
var containers_util_exports = {};
__export(containers_util_exports, {
  container: () => container,
  containerMessage: () => containerMessage,
  divider: () => divider,
  gallery: () => gallery,
  sectionWithButton: () => sectionWithButton,
  sectionWithThumbnail: () => sectionWithThumbnail,
  text: () => text,
  withoutPings: () => withoutPings
});
module.exports = __toCommonJS(containers_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
function containerMessage(container2) {
  return { components: [container2], flags: import_discord.MessageFlags.IsComponentsV2 };
}
function withoutPings(message) {
  return { ...message, allowedMentions: { parse: [] } };
}
function text(markdown) {
  return new import_discord.TextDisplayBuilder().setContent(markdown);
}
function divider(options = {}) {
  return new import_discord.SeparatorBuilder().setDivider(options.spacer !== true).setSpacing(options.large === true ? import_discord.SeparatorSpacingSize.Large : import_discord.SeparatorSpacingSize.Small);
}
function sectionWithButton(markdown, accessory) {
  return new import_discord.SectionBuilder().addTextDisplayComponents(text(markdown)).setButtonAccessory(accessory);
}
function sectionWithThumbnail(markdown, imageUrl, description) {
  const thumbnail = new import_discord.ThumbnailBuilder().setURL(imageUrl);
  if (description !== void 0) thumbnail.setDescription(description);
  return new import_discord.SectionBuilder().addTextDisplayComponents(text(markdown)).setThumbnailAccessory(thumbnail);
}
function gallery(imageUrl, description) {
  const item = new import_discord.MediaGalleryItemBuilder().setURL(imageUrl);
  if (description !== void 0) item.setDescription(description.slice(0, 1024));
  return new import_discord.MediaGalleryBuilder().addItems(item);
}
function container(options) {
  const built = new import_discord.ContainerBuilder();
  const accent = options.accent ?? (options.category === void 0 ? void 0 : (0, import_theme.categoryColour)(options.category));
  if (accent !== void 0) built.setAccentColor(accentNumber(accent));
  for (const part of options.parts) {
    if (part instanceof import_discord.TextDisplayBuilder) built.addTextDisplayComponents(part);
    else if (part instanceof import_discord.SectionBuilder) built.addSectionComponents(part);
    else if (part instanceof import_discord.SeparatorBuilder) built.addSeparatorComponents(part);
    else if (part instanceof import_discord.MediaGalleryBuilder) built.addMediaGalleryComponents(part);
    else built.addActionRowComponents(part);
  }
  return built;
}
function accentNumber(colour) {
  try {
    return (0, import_discord.resolveColor)(colour);
  } catch {
    return (0, import_discord.resolveColor)(import_theme.theme.colours.default);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  container,
  containerMessage,
  divider,
  gallery,
  sectionWithButton,
  sectionWithThumbnail,
  text,
  withoutPings
});
//# sourceMappingURL=containers.util.js.map