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
var noticePanel_util_exports = {};
__export(noticePanel_util_exports, {
  nextTone: () => nextTone,
  noticeBoard: () => noticeBoard,
  noticeEditor: () => noticeEditor,
  noticeHint: () => noticeHint
});
module.exports = __toCommonJS(noticePanel_util_exports);
var import_discord = require("discord.js");
var import_brand = require("../../core/brand.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
var import_notices = require("./notices.constants.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_shared = require("@testify/shared");
const NOTICE_TONE_LOOK = {
  info: { emoji: "\u{1F4E3}", label: "Notice" },
  problem: { emoji: "\u26A0\uFE0F", label: "Problem" },
  fixed: { emoji: "\u2705", label: "Fixed" }
};
const EDIT_GRACE_MS = 6e4;
function nextTone(tone) {
  return import_shared.NOTICE_TONES[(import_shared.NOTICE_TONES.indexOf(tone) + 1) % import_shared.NOTICE_TONES.length] ?? "info";
}
const stamp = (iso, style = "R") => (0, import_format.discordTime)(Date.parse(iso), style);
const fullStamp = (iso) => `${stamp(iso, "f")} (${stamp(iso)})`;
function noticeText(notice, now) {
  const look = NOTICE_TONE_LOOK[notice.tone];
  const edited = Date.parse(notice.updatedAt) - Date.parse(notice.publishedAt) > EDIT_GRACE_MS;
  const when = (0, import_shared.isScheduled)(notice, now) ? `\u23F3 goes up ${stamp(notice.publishedAt)}` : `posted ${stamp(notice.publishedAt)}${edited ? ` \xB7 edited ${stamp(notice.updatedAt)}` : ""}`;
  const ends = notice.endsAt === null ? "" : ` \xB7 comes down ${stamp(notice.endsAt)}`;
  return [`### ${look.emoji} ${(0, import_format.escapeMarkdown)(notice.title)}`, notice.body, `-# ${look.label} \xB7 ${when}${ends}`].join(
    "\n"
  );
}
function noticeBoard(notices, ownerId, note, now = /* @__PURE__ */ new Date()) {
  const parts = [(0, import_containers.text)(`## \u{1F4E3} Bot notifications
-# From the people who run ${(0, import_brand.botName)()}.`)];
  if (note !== void 0) parts.push((0, import_containers.text)(`-# ${note}`));
  if (notices.length === 0) {
    parts.push(
      (0, import_containers.text)(
        ownerId === null ? "Nothing to tell you right now." : "Nothing is up. Post one, and everybody who uses the bot is told about it the next time they run a command or open the dashboard."
      )
    );
  }
  for (const notice of notices) parts.push((0, import_containers.divider)(), (0, import_containers.text)(noticeText(notice, now)));
  if (ownerId !== null) {
    const full = notices.length >= import_shared.NOTICE_LIMITS.maxActive;
    parts.push((0, import_containers.divider)());
    if (notices.length > 0) {
      parts.push(
        (0, import_components.row)(
          (0, import_components.select)({
            id: (0, import_button.customId)(import_notices.NOTICE_PANEL_ID, "open", ownerId),
            placeholder: "Choose one to change or remove\u2026",
            options: notices.map(
              (notice) => (0, import_components.option)({
                label: notice.title,
                value: notice.id,
                description: `${(0, import_shared.isScheduled)(notice, now) ? "Goes up later \xB7 " : ""}${notice.body.replace(/\s+/g, " ")}`,
                emoji: NOTICE_TONE_LOOK[notice.tone].emoji
              })
            )
          })
        )
      );
    }
    parts.push(
      (0, import_components.row)(
        ...import_shared.NOTICE_TONES.map(
          (tone) => (0, import_components.button)({
            id: (0, import_button.customId)(import_notices.NOTICE_PANEL_ID, "new", tone, ownerId),
            label: `Post: ${NOTICE_TONE_LOOK[tone].label}`,
            emoji: NOTICE_TONE_LOOK[tone].emoji,
            style: tone === "info" ? import_discord.ButtonStyle.Success : import_discord.ButtonStyle.Secondary,
            disabled: full
          })
        )
      ),
      (0, import_containers.text)(
        full ? `-# ${String(import_shared.NOTICE_LIMITS.maxActive)} is as many as can be up at once. Remove one to post another.` : "-# Only the bot's owners see these controls. A new notification is mentioned once to everybody, after their next command and on the dashboard."
      )
    );
  }
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "info", parts })));
}
function noticeEditor(state, ownerId, now = /* @__PURE__ */ new Date()) {
  const { notice } = state;
  const args = [notice.id];
  const look = NOTICE_TONE_LOOK[notice.tone];
  const waiting = (0, import_shared.isScheduled)(notice, now);
  const actions = state.confirmingRemove ? [
    { action: "remove-yes", label: "Remove it", style: import_discord.ButtonStyle.Danger, args },
    { action: "remove-no", label: "Keep it", args }
  ] : [
    waiting ? { action: "again", label: "Post now", emoji: "\u{1F4E3}", style: import_discord.ButtonStyle.Success, args } : { action: "again", label: "Tell everybody again", emoji: "\u{1F514}", args },
    { action: "remove", label: "Remove", style: import_discord.ButtonStyle.Danger, args },
    { action: "board", label: "All notifications" }
  ];
  return (0, import_containers.withoutPings)(
    (0, import_settingsScreen.settingsScreen)({
      id: import_notices.NOTICE_PANEL_ID,
      ownerId,
      category: "info",
      title: "\u{1F4E3} Notification",
      status: state.confirmingRemove ? "Remove this notification? Nobody sees it after this." : "Every change applies the moment you make it. Changing the words tells nobody again.",
      ...state.note !== void 0 ? { note: state.note } : {},
      rows: [
        { label: "Title", value: (0, import_format.escapeMarkdown)(notice.title), action: { action: "edit", label: "Edit", args } },
        {
          label: "Kind",
          value: `${look.emoji} ${look.label}`,
          action: { action: "tone", label: "Change", args }
        },
        { label: "Message", value: notice.body },
        waiting ? {
          label: "Goes up",
          value: fullStamp(notice.publishedAt),
          action: { action: "start", label: "Change", args }
        } : { label: "Went up", value: stamp(notice.publishedAt) },
        {
          label: "Comes down",
          value: notice.endsAt === null ? "When it is removed" : fullStamp(notice.endsAt),
          action: { action: "end", label: "Change", args }
        }
      ],
      actions
    })
  );
}
function noticeHint(unread, command) {
  const what = unread === 1 ? "is 1 new notification" : `are ${String(unread)} new notifications`;
  return (0, import_embeds.embed)({
    category: "info",
    description: `\u{1F4E3} There ${what} from the people who run ${(0, import_brand.botName)()}. Run \`${command}\` to read ${unread === 1 ? "it" : "them"}.`
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  nextTone,
  noticeBoard,
  noticeEditor,
  noticeHint
});
//# sourceMappingURL=noticePanel.util.js.map