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
var casinoSweep_util_exports = {};
__export(casinoSweep_util_exports, {
  settleIdleHands: () => settleIdleHands
});
module.exports = __toCommonJS(casinoSweep_util_exports);
var import_errors = require("../core/errors.js");
var import_casinoRepository = require("../database/repositories/casinoRepository.js");
var import_casino = require("../lib/casino/index.js");
const PER_SWEEP = 25;
async function settleIdleHands(client) {
  const hands = await (0, import_casinoRepository.expiredHands)(/* @__PURE__ */ new Date(), PER_SWEEP);
  for (const hand of hands) {
    const settled = await (0, import_casino.settleAbandoned)(hand).catch((error) => {
      if (error instanceof import_errors.UserFacingError) return null;
      throw error;
    });
    if (settled === null) continue;
    client.logger.debug({ guildId: hand.guildId, game: hand.game }, "[CASINO] Settled an idle hand");
    if (hand.channelId === null || hand.messageId === null) continue;
    const message = settled.game === "blackjack" ? (0, import_casino.blackjackMessage)(settled.view, hand.userId) : (0, import_casino.hiloMessage)(settled.view, hand.userId);
    try {
      const channel = await client.channels.fetch(hand.channelId);
      if (channel?.isTextBased() === true) await channel.messages.edit(hand.messageId, message);
    } catch (error) {
      client.logger.debug({ err: (0, import_errors.toError)(error) }, "[CASINO] Could not update an idle hand's message");
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  settleIdleHands
});
//# sourceMappingURL=casinoSweep.util.js.map