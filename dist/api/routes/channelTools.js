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
var channelTools_exports = {};
__export(channelTools_exports, {
  channelTools: () => channelTools
});
module.exports = __toCommonJS(channelTools_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
const channelTools = new import_hono.Hono();
channelTools.use("*", import_session.requireGuild);
const manageChannels = (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageChannels);
channelTools.get("/", manageChannels, (context) => context.json((0, import_moderation.readChannelTools)((0, import_context.guildOf)(context), (0, import_context.readerOf)(context))));
channelTools.patch("/:channelId", manageChannels, async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { channelId } = (0, import_validate.parseParams)(context, import_shared.channelToolParams);
  const patch = await (0, import_validate.parseBody)(context, import_shared.channelToolPatch);
  const reader = (0, import_context.readerOf)(context);
  const channel = (0, import_moderation.textChannelOf)(guild, channelId, reader);
  const before = (0, import_moderation.toolChannel)(channel, guild, reader);
  if (patch.locked !== void 0 && !before.canLock) {
    throw (0, import_errors.forbidden)(
      "channel_out_of_reach",
      `Locking #${channel.name} needs Manage Channels for you and Manage Roles for me there.`
    );
  }
  if (patch.slowmodeSeconds !== void 0 && !before.canSlow) {
    throw (0, import_errors.forbidden)("channel_out_of_reach", `Slowmode in #${channel.name} needs Manage Channels for both of us there.`);
  }
  const reason = `${(0, import_context.actorOf)(context).name}: ${patch.reason ?? import_moderation.DEFAULT_REASON}`;
  if (patch.locked !== void 0) await (0, import_moderation.setLocked)(channel, guild, patch.locked, reason);
  if (patch.slowmodeSeconds !== void 0) await (0, import_moderation.setSlowmode)(channel, patch.slowmodeSeconds, reason);
  const parts = [];
  if (patch.locked !== void 0) parts.push(`${patch.locked ? "Locked" : "Unlocked"} #${channel.name}`);
  if (patch.slowmodeSeconds !== void 0) parts.push(`Set slowmode in #${channel.name}`);
  await (0, import_audit.auditChange)(context, {
    action: "channel.tools",
    summary: parts.join(", "),
    before: { locked: before.locked, slowmodeSeconds: before.slowmodeSeconds },
    after: { locked: patch.locked ?? before.locked, slowmodeSeconds: patch.slowmodeSeconds ?? before.slowmodeSeconds }
  });
  const after = (0, import_moderation.toolChannel)((0, import_moderation.textChannelOf)(guild, channelId), guild, reader);
  return context.json(patch.locked === void 0 ? after : { ...after, locked: patch.locked });
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  channelTools
});
//# sourceMappingURL=channelTools.js.map