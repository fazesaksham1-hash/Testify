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
var embeds_util_exports = {};
__export(embeds_util_exports, {
  embed: () => embed,
  errorEmbed: () => errorEmbed,
  refusalEmbed: () => refusalEmbed,
  successEmbed: () => successEmbed,
  warningEmbed: () => warningEmbed,
  withPageFooter: () => withPageFooter
});
module.exports = __toCommonJS(embeds_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_theme = require("../../config/theme.js");
var import_brand = require("../../core/brand.js");
var import_format = require("../format/format.util.js");
function embed(options) {
  const builder = new import_discord.EmbedBuilder().setColor(pickColour(options));
  if (options.title !== void 0) builder.setTitle((0, import_format.truncate)(options.title, import_constants.LIMITS.embedTitle));
  if (options.description !== void 0) builder.setDescription((0, import_format.truncate)(options.description, import_constants.LIMITS.embedDescription));
  if (options.url !== void 0) builder.setURL(options.url);
  if (options.fields !== void 0) builder.addFields(...options.fields.map(clampField));
  if (options.thumbnail !== void 0) builder.setThumbnail(options.thumbnail);
  if (options.image !== void 0) builder.setImage(options.image);
  if (options.author) {
    builder.setAuthor({
      name: (0, import_format.truncate)(options.author.name, import_constants.LIMITS.embedTitle),
      ...options.author.iconURL !== void 0 ? { iconURL: options.author.iconURL } : {},
      ...options.author.url !== void 0 ? { url: options.author.url } : {}
    });
  }
  builder.setFooter({
    // Discord rejects an empty footer, so a blank string falls back to the name.
    text: (0, import_format.truncate)(
      options.footer !== void 0 && options.footer !== "" ? options.footer : (0, import_brand.botName)(),
      import_constants.LIMITS.embedTitle
    ),
    ...options.footerIcon !== void 0 ? { iconURL: options.footerIcon } : {}
  });
  if (options.timestamp !== false) builder.setTimestamp();
  return builder;
}
function pickColour(options) {
  if (options.colour !== void 0) return options.colour;
  if (options.category !== void 0) return (0, import_theme.categoryColour)(options.category);
  return import_theme.theme.colours.default;
}
function clampField(field) {
  return {
    ...field,
    name: (0, import_format.truncate)(field.name, import_constants.LIMITS.embedTitle),
    value: (0, import_format.truncate)(field.value, import_constants.LIMITS.embedFieldValue)
  };
}
function errorEmbed(message) {
  return embed({ colour: import_theme.theme.colours.error, description: `${import_theme.theme.emoji.error} ${message}` });
}
function refusalEmbed(refusal) {
  if (typeof refusal === "string") return errorEmbed(refusal);
  return embed({
    colour: refusal.tone === "error" ? import_theme.theme.colours.error : import_theme.theme.colours.warning,
    title: refusal.title,
    description: refusal.message,
    ...refusal.fields === void 0 ? {} : { fields: refusal.fields }
  });
}
function successEmbed(message) {
  return embed({ colour: import_theme.theme.colours.success, description: `${import_theme.theme.emoji.success} ${message}` });
}
function warningEmbed(message) {
  return embed({ colour: import_theme.theme.colours.warning, description: `${import_theme.theme.emoji.warning} ${message}` });
}
function withPageFooter(builder, page, total) {
  const existing = builder.data.footer?.text;
  const pageText = `Page ${page + 1} of ${Math.max(1, total)}`;
  return builder.setFooter({ text: existing ? `${pageText} \u2022 ${existing}` : pageText });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  embed,
  errorEmbed,
  refusalEmbed,
  successEmbed,
  warningEmbed,
  withPageFooter
});
//# sourceMappingURL=embeds.util.js.map