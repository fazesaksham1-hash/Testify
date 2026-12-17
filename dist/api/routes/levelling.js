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
var levelling_exports = {};
__export(levelling_exports, {
  levelling: () => levelling
});
module.exports = __toCommonJS(levelling_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_levelling = require("../../lib/levelling/index.js");
var import_settings = require("../../lib/settings/index.js");
var import_shared = require("@testify/shared");
const levelling = new import_hono.Hono();
levelling.use("*", import_session.requireGuild);
levelling.get("/", async (context) => context.json(await (0, import_settings.readLevelConfig)((0, import_context.guildIdOf)(context))));
levelling.patch("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.levellingPatchSchema);
  const before = await (0, import_settings.readLevelConfig)(guildId);
  await (0, import_levelRepository.saveLevelSettings)(guildId, {
    // The stored field is the inverse.
    ...patch.enabled === void 0 ? {} : { isDisabled: !patch.enabled },
    ...patch.announce === void 0 ? {} : { announce: patch.announce },
    ...patch.stackRewards === void 0 ? {} : { stackRewards: patch.stackRewards },
    ...patch.levelUpChannelId === void 0 ? {} : { levelUpChannelId: patch.levelUpChannelId }
  });
  const after = await (0, import_settings.readLevelConfig)(guildId);
  await (0, import_audit.auditSettings)(context, { action: "levelling.update", summary: summarisePatch(patch), before, after });
  return context.json(after);
});
levelling.put("/boosts", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const boosts = await (0, import_validate.parseBody)(context, import_shared.boostsSchema);
  const before = await (0, import_settings.readLevelConfig)(guildId);
  await (0, import_levelRepository.saveLevelSettings)(guildId, { boosts });
  await (0, import_audit.auditChange)(context, {
    action: "levelling.boosts.update",
    summary: `Set ${count(boosts.length, "boost role")}`,
    before: { boosts: before.boosts },
    after: { boosts }
  });
  return context.json(await (0, import_settings.readLevelConfig)(guildId));
});
levelling.put("/rewards", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageRoles), async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const rewards = await (0, import_validate.parseBody)(context, import_shared.rewardsSchema);
  (0, import_reach.requireGrantable)(
    context,
    rewards.map((reward) => reward.roleId)
  );
  const before = await (0, import_settings.readLevelConfig)(guildId);
  await (0, import_levelRepository.saveLevelSettings)(guildId, { rewards: (0, import_levelling.sortRewards)(rewards) });
  await (0, import_audit.auditChange)(context, {
    action: "levelling.rewards.update",
    summary: `Set ${count(rewards.length, "role reward")}`,
    before: { rewards: before.rewards },
    after: { rewards }
  });
  return context.json(await (0, import_settings.readLevelConfig)(guildId));
});
levelling.put("/ignores", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const ignores = await (0, import_validate.parseBody)(context, import_shared.ignoresSchema);
  const before = await (0, import_settings.readLevelConfig)(guildId);
  await (0, import_levelRepository.saveLevelSettings)(guildId, {
    ignoredChannelIds: ignores.channelIds,
    ignoredRoleIds: ignores.roleIds
  });
  await (0, import_audit.auditChange)(context, {
    action: "levelling.ignores.update",
    summary: `Ignoring ${count(ignores.channelIds.length, "channel")} and ${count(ignores.roleIds.length, "role")}`,
    before: { ignoredChannelIds: before.ignoredChannelIds, ignoredRoleIds: before.ignoredRoleIds },
    after: { ignoredChannelIds: ignores.channelIds, ignoredRoleIds: ignores.roleIds }
  });
  return context.json(await (0, import_settings.readLevelConfig)(guildId));
});
levelling.delete("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const before = await (0, import_settings.readLevelConfig)(guildId);
  await (0, import_levelRepository.deleteLevelSettings)(guildId);
  await (0, import_audit.auditChange)(context, {
    action: "levelling.reset",
    summary: "Cleared the levelling configuration",
    before
  });
  return context.json({
    config: await (0, import_settings.readLevelConfig)(guildId),
    message: "Levelling settings cleared. Nobody lost the XP they had already earned."
  });
});
function count(value, noun) {
  return `${String(value)} ${noun}${value === 1 ? "" : "s"}`;
}
function summarisePatch(patch) {
  const parts = [];
  if (patch.enabled !== void 0) parts.push(patch.enabled ? "Turned levelling on" : "Turned levelling off");
  if (patch.announce !== void 0) parts.push(patch.announce ? "Announcing level-ups" : "Silenced level-ups");
  if (patch.stackRewards !== void 0) {
    parts.push(patch.stackRewards ? "Rewards stack" : "Only the highest reward is kept");
  }
  if (patch.levelUpChannelId !== void 0) {
    parts.push(
      patch.levelUpChannelId === null ? "Announcing where they were talking" : "Changed the announcement channel"
    );
  }
  return parts.length === 0 ? "Changed the levelling settings" : parts.join(", ");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  levelling
});
//# sourceMappingURL=levelling.js.map