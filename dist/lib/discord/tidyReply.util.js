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
var tidyReply_util_exports = {};
__export(tidyReply_util_exports, {
  cleanupFooter: () => cleanupFooter,
  replyTemporarily: () => replyTemporarily,
  tidyNote: () => tidyNote,
  withTidyNote: () => withTidyNote
});
module.exports = __toCommonJS(tidyReply_util_exports);
var import_discord = require("discord.js");
var import_discord2 = require("./discord.constants.js");
function cleanupFooter(afterMs = import_discord2.TIDY_AFTER_MS) {
  const seconds = Math.max(1, Math.round(afterMs / 1e3));
  return `This message disappears in ${seconds} second${seconds === 1 ? "" : "s"}.`;
}
async function replyTemporarily(client, message, content, afterMs = import_discord2.TIDY_AFTER_MS, quiet = false) {
  const sent = await message.reply({
    embeds: [content.setFooter({ text: cleanupFooter(afterMs) })],
    failIfNotExists: false,
    ...quiet ? { allowedMentions: { parse: [], repliedUser: false } } : {}
  });
  client.timers.after(`tidy:${sent.id}`, afterMs, async () => {
    await sent.delete().catch(() => null);
  });
}
function tidyNote(deadline) {
  return `-# This message will be deleted <t:${String(Math.ceil(deadline / 1e3))}:R>.`;
}
function withTidyNote(payload, note) {
  const flags = new import_discord.MessageFlagsBitField(payload.flags ?? 0);
  if (flags.has(import_discord.MessageFlags.IsComponentsV2)) {
    return { ...payload, components: [...payload.components ?? [], new import_discord.TextDisplayBuilder().setContent(note)] };
  }
  const content = typeof payload.content === "string" && payload.content !== "" ? `${payload.content}
${note}` : note;
  return { ...payload, content };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  cleanupFooter,
  replyTemporarily,
  tidyNote,
  withTidyNote
});
//# sourceMappingURL=tidyReply.util.js.map