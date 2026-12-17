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
var auditLabels_util_exports = {};
__export(auditLabels_util_exports, {
  AUDIT_EVENT_LABELS: () => AUDIT_EVENT_LABELS
});
module.exports = __toCommonJS(auditLabels_util_exports);
const AUDIT_EVENT_LABELS = {
  messageDelete: { label: "Message deleted", describes: "Someone's message was removed" },
  messageUpdate: { label: "Message edited", describes: "A message was changed" },
  channelCreate: { label: "Channel created", describes: "A new channel appeared" },
  channelDelete: { label: "Channel deleted", describes: "A channel was removed" },
  channelUpdate: { label: "Channel updated", describes: "A channel was renamed or reconfigured" },
  roleCreate: { label: "Role created", describes: "A new role was added" },
  roleDelete: { label: "Role deleted", describes: "A role was removed" },
  roleUpdate: { label: "Role updated", describes: "A role's name, colour or permissions changed" },
  memberJoin: { label: "Member joined", describes: "Someone joined the server" },
  memberLeave: { label: "Member left", describes: "Someone left or was removed" },
  memberUpdate: { label: "Member updated", describes: "Nickname or roles changed" },
  banAdd: { label: "Member banned", describes: "Someone was banned" },
  banRemove: { label: "Member unbanned", describes: "A ban was lifted" },
  emojiUpdate: { label: "Emoji changed", describes: "Server emoji were added or removed" },
  guildUpdate: { label: "Server updated", describes: "Server settings changed" },
  inviteUpdate: { label: "Invites changed", describes: "An invite was created or deleted" },
  threadUpdate: { label: "Threads changed", describes: "A thread was created, archived or deleted" },
  voiceUpdate: { label: "Voice activity", describes: "Members joining or leaving voice channels" }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AUDIT_EVENT_LABELS
});
//# sourceMappingURL=auditLabels.util.js.map