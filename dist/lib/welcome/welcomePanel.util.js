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
var welcomePanel_util_exports = {};
__export(welcomePanel_util_exports, {
  welcomePanel: () => welcomePanel
});
module.exports = __toCommonJS(welcomePanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_welcome = require("./welcome.constants.js");
var import_welcome3 = require("./welcome.util.js");
const STYLE_LABELS = {
  text: "Plain message",
  embed: "Embed",
  card: "Image card"
};
function control(action, ownerId, ...args) {
  return (0, import_button.customId)(import_welcome.WELCOME_PANEL_ID, action, ...args, ownerId);
}
function summary(config) {
  if (config === null) {
    return "## \u{1F44B} Welcome messages\nNobody is greeted yet. Pick a channel below and I will start.\n-# You can change the wording and the look afterwards.";
  }
  return `## \u{1F44B} Welcome messages
New members are greeted in <#${config.channelId}> as a **${STYLE_LABELS[config.style].toLowerCase()}**.
-# ${backgroundNote(config)}`;
}
function backgroundNote(config) {
  if (config.style !== "card") return "Switch to the image card for a picture with their avatar.";
  return config.hasBackground ? "Using your background image." : "Using the default background.";
}
function placeholderHelp() {
  const rows = import_welcome3.WELCOME_PLACEHOLDERS.map((token) => `\`${token}\` \u2014 ${import_welcome3.PLACEHOLDER_HELP[token]}`).join("\n");
  return `**Placeholders**
${rows}`;
}
function welcomePanel(state, ownerId) {
  const { config } = state;
  const off = config === null;
  const parts = [(0, import_containers.text)(summary(config))];
  if (state.note !== void 0) parts.push((0, import_containers.text)(`-# ${state.note}`));
  parts.push((0, import_containers.divider)());
  if (config !== null) {
    parts.push((0, import_containers.text)(`**The message**
>>> ${config.message}`), (0, import_containers.divider)({ spacer: true }), (0, import_containers.text)(placeholderHelp()));
  }
  parts.push(
    (0, import_containers.divider)(),
    (0, import_containers.text)("**Greeting channel**\n-# Where the welcome is posted when someone joins."),
    (0, import_components.row)(
      (0, import_components.channelSelect)({
        id: control("channel", ownerId),
        placeholder: off ? "Greet new members in\u2026" : "Move the greeting somewhere else\u2026",
        ...config !== null ? { defaultChannelIds: [config.channelId] } : {}
      })
    ),
    (0, import_components.row)(
      (0, import_components.button)({
        id: control("style", ownerId, "text"),
        label: STYLE_LABELS.text,
        style: config?.style === "text" ? import_discord.ButtonStyle.Primary : import_discord.ButtonStyle.Secondary,
        disabled: off || config.style === "text"
      }),
      (0, import_components.button)({
        id: control("style", ownerId, "embed"),
        label: STYLE_LABELS.embed,
        style: config?.style === "embed" ? import_discord.ButtonStyle.Primary : import_discord.ButtonStyle.Secondary,
        disabled: off || config.style === "embed"
      }),
      (0, import_components.button)({
        id: control("style", ownerId, "card"),
        label: STYLE_LABELS.card,
        style: config?.style === "card" ? import_discord.ButtonStyle.Primary : import_discord.ButtonStyle.Secondary,
        disabled: off || config.style === "card"
      })
    ),
    (0, import_components.row)(
      (0, import_components.button)({
        id: control("edit", ownerId),
        label: "Edit the message",
        style: import_discord.ButtonStyle.Success,
        disabled: off
      }),
      (0, import_components.button)({ id: control("preview", ownerId), label: "Preview", disabled: off }),
      (0, import_components.button)({
        id: control("clear-bg", ownerId),
        label: "Remove background",
        // Only meaningful once a background exists and the card is what is shown.
        disabled: off || !config.hasBackground
      }),
      (0, import_components.button)({
        id: control("off", ownerId),
        label: "Turn off",
        style: import_discord.ButtonStyle.Danger,
        disabled: off
      })
    )
  );
  if (config !== null && config.style === "card") {
    parts.push(
      (0, import_containers.text)(
        "-# Upload your own background with `/welcome background` \u2014 a PNG or JPG, ideally 1024\xD7400. Without one the card uses the default gradient."
      )
    );
  }
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "settings", parts })));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  welcomePanel
});
//# sourceMappingURL=welcomePanel.util.js.map