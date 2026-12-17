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
var supportScreen_util_exports = {};
__export(supportScreen_util_exports, {
  choiceName: () => choiceName,
  discordMarkdown: () => discordMarkdown,
  suggestionName: () => suggestionName,
  supportScreen: () => supportScreen
});
module.exports = __toCommonJS(supportScreen_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
var import_support = require("./support.constants.js");
var import_shared = require("@testify/shared");
const TOPIC_LABELS = {
  "getting-started": "Getting started",
  dashboard: "Using the dashboard",
  setup: "Setting up features",
  moderation: "Moderation",
  community: "Economy, games and fun",
  music: "Music",
  troubleshooting: "Fixing problems",
  commands: "Command reference"
};
const TOPIC_EMOJI = {
  "getting-started": "\u{1F680}",
  dashboard: "\u{1F5A5}\uFE0F",
  setup: "\u2699\uFE0F",
  moderation: "\u{1F6E1}\uFE0F",
  community: "\u{1F389}",
  music: "\u{1F3B5}",
  troubleshooting: "\u{1F9F0}",
  commands: "\u2328\uFE0F"
};
const CHOICE_NAME_MAX = 100;
function choiceName(name) {
  return (0, import_format.truncate)(name, CHOICE_NAME_MAX);
}
function suggestionName(link) {
  return choiceName(`${TOPIC_EMOJI[link.topic]} ${link.title}`);
}
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
function discordMarkdown(body, dashboard) {
  return body.replace(LINK, (_whole, label, href) => {
    const target = (0, import_shared.linkTarget)(href);
    if (target === null) return label;
    if (target.external) return `[${label}](${target.href})`;
    return dashboard === null ? label : `[${label}](${dashboard.replace(/\/$/, "")}${target.href})`;
  });
}
function supportScreen(reply, options) {
  const parts = [];
  if (reply.answer === null) {
    parts.push(
      (0, import_containers.text)("## No article for that"),
      (0, import_containers.text)(
        `I can only help with ${options.bot}: its dashboard, adding it to a server, setting it up and its commands.

Try asking in other words \u2014 \`/ask\` suggests articles as you type${reply.related.length > 0 ? ", or open one of these" : ""}.`
      )
    );
  } else {
    const { topic, title, body } = reply.answer;
    parts.push(
      (0, import_containers.text)(`-# ${TOPIC_EMOJI[topic]} ${TOPIC_LABELS[topic]}
## ${title}`),
      (0, import_containers.text)(discordMarkdown(body, options.dashboard))
    );
  }
  if (reply.related.length > 0) {
    parts.push((0, import_containers.divider)(), (0, import_containers.text)("### Related"));
    for (const link of reply.related) {
      parts.push(
        (0, import_containers.sectionWithButton)(
          suggestionName(link),
          (0, import_components.button)({
            id: (0, import_button.customId)(import_support.SUPPORT_PANEL_ID, "open", link.id, options.ownerId),
            label: "Open",
            style: import_discord.ButtonStyle.Secondary
          })
        )
      );
    }
  }
  const links = [
    ...options.dashboard === null ? [] : [(0, import_components.linkButton)("Help page", `${options.dashboard.replace(/\/$/, "")}/help`, "\u{1F4D6}")],
    ...options.supportServer === null ? [] : [(0, import_components.linkButton)("Support server", options.supportServer, "\u{1F4AC}")]
  ];
  if (links.length > 0) parts.push((0, import_containers.divider)(), (0, import_components.row)(...links));
  parts.push((0, import_containers.text)("-# Every answer is a written help article, so nothing here is made up."));
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "info", parts }));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  choiceName,
  discordMarkdown,
  suggestionName,
  supportScreen
});
//# sourceMappingURL=supportScreen.util.js.map