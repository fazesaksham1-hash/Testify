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
var heistActions_util_exports = {};
__export(heistActions_util_exports, {
  finishHeist: () => finishHeist,
  heistForming: () => heistForming
});
module.exports = __toCommonJS(heistActions_util_exports);
var import_node_crypto = require("node:crypto");
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_button = require("../../core/button.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_components = require("../discord/components.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_economy = require("./economy.constants.js");
var import_heistState = require("./heistState.util.js");
var import_format = require("../format/format.util.js");
function heistForming(state) {
  const closesAt = state.startedAt + import_constants.ECONOMY.heistJoinWindowMs;
  return {
    embeds: [
      (0, import_embeds.embed)({
        category: "economy",
        title: "\u{1F3AD} A heist is forming",
        description: `<@${state.leaderId}> is putting a crew together. It starts ${(0, import_format.discordTime)(closesAt, "R")}, or when they press **Start now**.`,
        fields: [
          { name: "Stake", value: `**${(0, import_format.formatNumber)(state.stake)}** each`, inline: true },
          {
            name: "Crew",
            value: `${String(state.participants.size)} of ${String(import_constants.ECONOMY.heistMaxPlayers)}`,
            inline: true
          },
          { name: "Needs", value: `At least ${String(import_constants.ECONOMY.heistMinPlayers)}`, inline: true },
          { name: "In the crew", value: [...state.participants].map((id) => `<@${id}>`).join(", ") }
        ]
      })
    ],
    components: [
      (0, import_components.row)(
        (0, import_components.button)({ id: (0, import_button.customId)(import_economy.HEIST_ID, "join", state.guildId), label: "Join the crew", style: import_discord.ButtonStyle.Success }),
        (0, import_components.button)({
          id: (0, import_button.customId)(import_economy.HEIST_ID, "start", state.guildId, state.leaderId),
          label: "Start now",
          style: import_discord.ButtonStyle.Primary
        })
      )
    ]
  };
}
async function finishHeist(guildId, post) {
  const heists = (0, import_heistState.activeHeists)();
  const state = heists.get(guildId);
  if (state === void 0) return;
  heists.delete(guildId);
  if (state.participants.size < import_constants.ECONOMY.heistMinPlayers) {
    await post(calledOff(`Not enough people joined. A heist needs at least ${String(import_constants.ECONOMY.heistMinPlayers)}.`));
    return;
  }
  const paid = [];
  for (const userId of state.participants) {
    if (await (0, import_economyRepository.debitWallet)(state.guildId, userId, state.stake)) paid.push(userId);
  }
  if (paid.length < import_constants.ECONOMY.heistMinPlayers) {
    for (const userId of paid) await (0, import_economyRepository.adjustWallet)(state.guildId, userId, state.stake);
    await post(calledOff("Too many of the crew could not cover the stake, so everybody has been refunded."));
    return;
  }
  const chance = Math.min(0.75, 0.3 + paid.length * 0.08);
  const succeeded = Math.random() < chance;
  const pot = state.stake * paid.length;
  for (const userId of paid) {
    await (0, import_economyRepository.setCooldown)(state.guildId, userId, "heist", /* @__PURE__ */ new Date());
    await (0, import_economyRepository.incrementCounters)(state.guildId, userId, succeeded ? { heistSuccess: 1 } : { heistFailed: 1 });
  }
  const crew = { name: "Crew", value: paid.map((id) => `<@${id}>`).join(", ") };
  if (!succeeded) {
    await post({
      embeds: [
        (0, import_embeds.embed)({
          category: "economy",
          title: "\u{1F6A8} The heist failed",
          description: `Security caught the crew, and the pot of **${(0, import_format.formatNumber)(pot)}** is gone.`,
          fields: [{ name: "Each member lost", value: (0, import_format.formatNumber)(state.stake), inline: true }, crew]
        })
      ]
    });
    return;
  }
  const multiplier = 1.5 + (0, import_node_crypto.randomInt)(0, 100) / 100;
  const payout = Math.floor(pot * multiplier / paid.length);
  for (const userId of paid) await (0, import_economyRepository.adjustWallet)(state.guildId, userId, payout);
  await post({
    embeds: [
      (0, import_embeds.embed)({
        category: "economy",
        title: "\u{1F4B0} The heist succeeded",
        description: `The crew got away with **${(0, import_format.formatNumber)(payout * paid.length)}**.`,
        fields: [
          { name: "Each member gets", value: `**${(0, import_format.formatNumber)(payout)}**`, inline: true },
          { name: "Profit each", value: `+${(0, import_format.formatNumber)(payout - state.stake)}`, inline: true },
          crew
        ]
      })
    ]
  });
}
function calledOff(reason) {
  return { embeds: [(0, import_embeds.embed)({ category: "economy", title: "\u{1F3AD} Heist called off", description: reason })] };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  finishHeist,
  heistForming
});
//# sourceMappingURL=heistActions.util.js.map