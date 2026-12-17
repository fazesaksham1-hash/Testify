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
var notices_exports = {};
__export(notices_exports, {
  default: () => notices_default
});
module.exports = __toCommonJS(notices_exports);
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_discord = require("../lib/discord/index.js");
var import_format = require("../lib/format/index.js");
var import_notices = require("../lib/notices/index.js");
var import_shared = require("@testify/shared");
const KEEP_PLACEHOLDER = "Blank keeps it up until you remove it. Or 6h, 3d";
const START_PLACEHOLDER = "Blank posts it now. Or 30m, 2h, 1d";
function noticeForm(action, args, notice) {
  const timing = notice === void 0 ? [
    { id: "start", label: "Put it up in", required: false, placeholder: START_PLACEHOLDER },
    { id: "keep", label: "Keep it up for", required: false, placeholder: KEEP_PLACEHOLDER }
  ] : [];
  return (0, import_discord.modalForm)({
    id: import_notices.NOTICE_PANEL_ID,
    action,
    args,
    title: notice === void 0 ? "New notification" : "Notification",
    fields: [
      {
        id: "title",
        label: "Title",
        maxLength: import_shared.NOTICE_LIMITS.maxTitle,
        placeholder: "Music is down for now",
        value: notice?.title ?? ""
      },
      {
        id: "body",
        label: "What everybody should know",
        paragraph: true,
        maxLength: import_shared.NOTICE_LIMITS.maxBody,
        placeholder: "YouTube is refusing the bot. SoundCloud still plays while it is looked into.",
        value: notice?.body ?? ""
      },
      ...timing
    ]
  });
}
function timeForm(action, args, field) {
  return (0, import_discord.modalForm)({
    id: import_notices.NOTICE_PANEL_ID,
    action,
    args,
    title: "Notification",
    fields: [{ id: "time", required: false, ...field }]
  });
}
function typedLength(interaction, id, label) {
  if (!interaction.isModalSubmit()) throw new import_errors.UserFacingError("Open the form again and fill it in.");
  const value = interaction.fields.getTextInputValue(id).trim();
  if (value === "") return null;
  const ms = (0, import_format.parseDuration)(value);
  if (ms === null) {
    throw new import_errors.UserFacingError(
      `**${label}** takes a length of time, like \`30m\`, \`2h\` or \`3d\`, or can be left blank.`
    );
  }
  return ms;
}
const isoAfter = (from, ms) => new Date(from + ms).toISOString();
const endLabel = (waiting) => waiting ? "Keep it up for, once it goes up" : "Take it down in";
const relative = (iso) => `<t:${String(Math.floor(Date.parse(iso) / 1e3))}:R>`;
function typed(interaction) {
  if (!interaction.isModalSubmit()) throw new import_errors.UserFacingError("Open the form again and fill it in.");
  return { title: interaction.fields.getTextInputValue("title"), body: interaction.fields.getTextInputValue("body") };
}
function toneOf(value) {
  return import_shared.NOTICE_TONES.find((tone) => tone === value) ?? "info";
}
var notices_default = (0, import_button.defineButton)({
  id: import_notices.NOTICE_PANEL_ID,
  ownerOnly: true,
  async run(interaction, context) {
    if (!context.client.isOwner(interaction.user.id)) {
      throw new import_errors.UserFacingError("Only the bot's owners can change its notifications.");
    }
    const ownerId = interaction.user.id;
    const [first = ""] = context.args;
    const board = async (note) => (0, import_discord.redrawPanel)(interaction, (0, import_notices.noticeBoard)(await (0, import_notices.allNotices)(), ownerId, note));
    const editor = async (notice, note) => (0, import_discord.redrawPanel)(interaction, (0, import_notices.noticeEditor)({ notice, ...note === void 0 ? {} : { note } }, ownerId));
    switch (context.action) {
      case "new":
        if (interaction.isButton()) await interaction.showModal(noticeForm("create", [toneOf(first), ownerId]));
        return;
      case "create": {
        const now = Date.now();
        const startIn = typedLength(interaction, "start", "Put it up in");
        const keepFor = typedLength(interaction, "keep", "Keep it up for");
        const startsAt = startIn === null ? now : now + startIn;
        const notice = await (0, import_notices.postNotice)(
          {
            ...typed(interaction),
            tone: toneOf(first),
            ...startIn === null ? {} : { startsAt: isoAfter(now, startIn) },
            endsAt: keepFor === null ? null : isoAfter(startsAt, keepFor)
          },
          ownerId,
          new Date(now)
        );
        await board(
          startIn === null ? "Posted. Everybody is told about it after their next command, and on the dashboard." : `Scheduled. It goes up ${relative(notice.publishedAt)}, and everybody is told after their next command from then.`
        );
        return;
      }
      case "open":
        if (interaction.isStringSelectMenu()) await editor(await (0, import_notices.readNotice)(interaction.values[0] ?? ""));
        return;
      case "edit":
        if (interaction.isButton()) {
          await interaction.showModal(noticeForm("save", [first, ownerId], await (0, import_notices.readNotice)(first)));
        }
        return;
      case "save":
        await editor(await (0, import_notices.changeNotice)(first, typed(interaction)), "Saved.");
        return;
      case "tone":
        await editor(await (0, import_notices.changeNotice)(first, { tone: (0, import_notices.nextTone)((await (0, import_notices.readNotice)(first)).tone) }));
        return;
      case "again": {
        const waiting = (0, import_shared.isScheduled)(await (0, import_notices.readNotice)(first), /* @__PURE__ */ new Date());
        await editor(
          await (0, import_notices.changeNotice)(first, { notifyAgain: true }),
          waiting ? "Posted. Everybody is told about it after their next command." : "Everybody is told about it again after their next command."
        );
        return;
      }
      case "start":
        if (interaction.isButton()) {
          await interaction.showModal(
            timeForm("start-save", [first, ownerId], { label: "Put it up in", placeholder: START_PLACEHOLDER })
          );
        }
        return;
      case "start-save": {
        const now = Date.now();
        const startIn = typedLength(interaction, "time", "Put it up in");
        await editor(
          await (0, import_notices.changeNotice)(
            first,
            startIn === null ? { notifyAgain: true } : { startsAt: isoAfter(now, startIn) },
            new Date(now)
          ),
          startIn === null ? "Posted. Everybody is told about it after their next command." : "Moved."
        );
        return;
      }
      case "end":
        if (interaction.isButton()) {
          const label = endLabel((0, import_shared.isScheduled)(await (0, import_notices.readNotice)(first), /* @__PURE__ */ new Date()));
          await interaction.showModal(timeForm("end-save", [first, ownerId], { label, placeholder: KEEP_PLACEHOLDER }));
        }
        return;
      case "end-save": {
        const now = Date.now();
        const current = await (0, import_notices.readNotice)(first);
        const waiting = (0, import_shared.isScheduled)(current, new Date(now));
        const keepFor = typedLength(interaction, "time", endLabel(waiting));
        const from = waiting ? Date.parse(current.publishedAt) : now;
        await editor(
          await (0, import_notices.changeNotice)(first, { endsAt: keepFor === null ? null : isoAfter(from, keepFor) }, new Date(now)),
          keepFor === null ? "It stays up until you remove it." : "Saved."
        );
        return;
      }
      case "remove":
      case "remove-no":
        await (0, import_discord.redrawPanel)(
          interaction,
          (0, import_notices.noticeEditor)({ notice: await (0, import_notices.readNotice)(first), confirmingRemove: context.action === "remove" }, ownerId)
        );
        return;
      case "remove-yes":
        await (0, import_notices.removeNotice)(first);
        await board("Removed. Nobody sees it any more.");
        return;
      case "board":
        await board();
        return;
    }
  }
});
//# sourceMappingURL=notices.js.map