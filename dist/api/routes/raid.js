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
var raid_exports = {};
__export(raid_exports, {
  raid: () => raid
});
module.exports = __toCommonJS(raid_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_raid = require("../../lib/raid/index.js");
var import_shared = require("@testify/shared");
const raid = new import_hono.Hono();
raid.use("*", import_session.requireGuild);
function summarise(patch) {
  const parts = [];
  if (patch.enabled !== void 0)
    parts.push(patch.enabled ? "Turned raid protection on" : "Turned raid protection off");
  if (patch.minAccountAgeMinutes !== void 0) parts.push("Changed the minimum account age");
  if (patch.spikeJoins !== void 0 || patch.spikeMinutes !== void 0) parts.push("Changed the spike alert");
  if (patch.alertChannelId !== void 0) parts.push("Moved raid alerts");
  if (patch.pingRoleId !== void 0) parts.push("Changed who a raid alert pings");
  return parts.join(", ");
}
raid.get("/", async (context) => context.json(await (0, import_raid.readRaidOverview)((0, import_context.guildOf)(context))));
raid.patch("/", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ModerateMembers), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.raidPatch);
  const before = await (0, import_raid.readRaidOverview)(guild);
  const saved = await (0, import_raid.applyRaidSettings)(
    guild,
    patch,
    context.get("session")?.userId ?? null,
    (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.MentionEveryone)
  );
  await (0, import_audit.auditSettings)(context, { action: "raid.update", summary: summarise(patch), before, after: saved });
  return context.json(saved);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  raid
});
//# sourceMappingURL=raid.js.map