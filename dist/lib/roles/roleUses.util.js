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
var roleUses_util_exports = {};
__export(roleUses_util_exports, {
  readRoleUses: () => readRoleUses
});
module.exports = __toCommonJS(roleUses_util_exports);
var import_autoRoleRepository = require("../../database/repositories/autoRoleRepository.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_musicSettingsRepository = require("../../database/repositories/musicSettingsRepository.js");
var import_raidRepository = require("../../database/repositories/raidRepository.js");
var import_roleMenuRepository = require("../../database/repositories/roleMenuRepository.js");
var import_shopRoleRepository = require("../../database/repositories/shopRoleRepository.js");
var import_ticketRepository = require("../../database/repositories/ticketRepository.js");
var import_verificationRepository = require("../../database/repositories/verificationRepository.js");
var import_levelling = require("../levelling/levelling.util.js");
const USED_BY = {
  levelReward: "levelling",
  levelBoost: "levelling",
  levelIgnored: "levelling",
  dj: "music",
  ticketStaff: "tickets",
  shop: "economy"
};
async function readRoleUses(guildId, off = /* @__PURE__ */ new Set()) {
  const [level, autoRoles, menus, music, tickets, raid, verify, shop] = await Promise.all([
    (0, import_levelRepository.getLevelSettings)(guildId),
    (0, import_autoRoleRepository.getAutoRoles)(guildId),
    (0, import_roleMenuRepository.listRoleMenus)(guildId),
    (0, import_musicSettingsRepository.getMusicSettings)(guildId),
    (0, import_ticketRepository.getTicketSetup)(guildId),
    (0, import_raidRepository.getRaidSettings)(guildId),
    (0, import_verificationRepository.getVerifyConfig)(guildId),
    (0, import_shopRoleRepository.listShopRoles)(guildId)
  ]);
  const levelling = (0, import_levelling.normaliseSettings)(level);
  const pairs = [
    ...levelling.rewards.map((reward) => [
      reward.roleId,
      { kind: "levelReward", level: reward.level }
    ]),
    ...levelling.boosts.map((boost) => [
      boost.roleId,
      { kind: "levelBoost", multiplier: boost.multiplier }
    ]),
    ...levelling.ignoredRoleIds.map((roleId) => [roleId, { kind: "levelIgnored" }]),
    ...(autoRoles?.roleIds ?? []).map((roleId) => [roleId, { kind: "joinRole" }]),
    ...menus.flatMap(
      (menu) => menu.roleIds.map((roleId) => [
        roleId,
        { kind: "roleMenu", menuId: menu.id, title: menu.title }
      ])
    ),
    ...(music?.djRoleIds ?? []).map((roleId) => [roleId, { kind: "dj" }]),
    ...tickets?.handlerRoleId ? [[tickets.handlerRoleId, { kind: "ticketStaff" }]] : [],
    ...raid?.pingRoleId ? [[raid.pingRoleId, { kind: "raidPing" }]] : [],
    ...verify?.roleId ? [[verify.roleId, { kind: "verified" }]] : [],
    ...shop.map((entry) => [entry.roleId, { kind: "shop", price: entry.price }])
  ];
  const uses = {};
  for (const [roleId, use] of pairs) {
    const feature = USED_BY[use.kind];
    if (feature === void 0 || !off.has(feature)) (uses[roleId] ??= []).push(use);
  }
  return { uses };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  readRoleUses
});
//# sourceMappingURL=roleUses.util.js.map