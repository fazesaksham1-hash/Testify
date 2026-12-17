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
var casinoSettingsPanel_util_exports = {};
__export(casinoSettingsPanel_util_exports, {
  casinoLobby: () => casinoLobby,
  casinoSettingsPanel: () => casinoSettingsPanel,
  parseLimits: () => parseLimits
});
module.exports = __toCommonJS(casinoSettingsPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_casino = require("./casino.constants.js");
var import_casinoSettings = require("./casinoSettings.util.js");
var import_chance = require("./chance.util.js");
var import_hilo = require("./hilo.util.js");
var import_slots = require("./slots.util.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
function casinoSettingsPanel(settings, userId, note) {
  const parts = [(0, import_containers.text)("## \u{1F3B0} Casino settings")];
  if (note !== void 0) parts.push((0, import_containers.text)(`-# ${note}`));
  parts.push(
    (0, import_containers.text)(
      settings.enabled ? "**Open.** Anybody with an economy account can play with their wallet here." : "**Closed.** Every casino game is refused here until it is opened again. Hands already dealt can still finish."
    ),
    (0, import_components.row)(
      (0, import_components.button)({
        id: (0, import_button.customId)(import_casino.CASINO_SETTINGS_ID, settings.enabled ? "close" : "open", userId),
        label: settings.enabled ? "Close the casino" : "Open the casino",
        emoji: settings.enabled ? "\u{1F6AB}" : "\u2705",
        style: settings.enabled ? import_discord.ButtonStyle.Danger : import_discord.ButtonStyle.Success
      })
    ),
    (0, import_containers.divider)(),
    (0, import_containers.text)("### \u{1F3B2} Games\nPress a game to switch it on or off.")
  );
  const gameButton = (game) => (0, import_components.button)({
    id: (0, import_button.customId)(import_casino.CASINO_SETTINGS_ID, "game", game, userId),
    label: import_casinoSettings.CASINO_GAME_LABELS[game],
    emoji: settings.games[game] ? import_casinoSettings.CASINO_GAME_EMOJI[game] : "\u{1F6AB}",
    style: settings.games[game] ? import_discord.ButtonStyle.Success : import_discord.ButtonStyle.Secondary,
    disabled: !settings.enabled
  });
  parts.push(
    (0, import_components.row)(...import_casinoSettings.CASINO_GAMES.slice(0, 3).map(gameButton)),
    (0, import_components.row)(...import_casinoSettings.CASINO_GAMES.slice(3).map(gameButton)),
    (0, import_containers.divider)(),
    (0, import_containers.text)(`### \u{1F4B0} Bet limits
${(0, import_casinoSettings.limitsLine)(settings)}`),
    (0, import_components.row)(
      (0, import_components.button)({
        id: (0, import_button.customId)(import_casino.CASINO_SETTINGS_ID, "limits", userId),
        label: "Change the limits",
        emoji: "\u270F\uFE0F",
        style: import_discord.ButtonStyle.Secondary
      })
    )
  );
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "casino", parts }));
}
function parseLimits(min, max) {
  const whole = (raw) => {
    const value = Number(raw.trim().replace(/[,_\s]/g, ""));
    return Number.isInteger(value) && value >= import_casinoSettings.CASINO_LIMITS.minBet && value <= import_casinoSettings.CASINO_LIMITS.maxBet ? value : null;
  };
  const range = `a whole number from ${(0, import_format.formatNumber)(import_casinoSettings.CASINO_LIMITS.minBet)} to ${(0, import_format.formatNumber)(import_casinoSettings.CASINO_LIMITS.maxBet)}`;
  const minBet = whole(min);
  if (minBet === null) return { ok: false, reason: `The smallest bet has to be ${range}.` };
  if (max.trim() === "") return { ok: true, minBet, maxBet: null };
  const maxBet = whole(max);
  if (maxBet === null) return { ok: false, reason: `The largest bet has to be ${range}, or left blank for no limit.` };
  return { ok: true, minBet, maxBet };
}
const percent = (fraction) => `${(fraction * 100).toFixed(1)}%`;
function casinoLobby(settings) {
  const lines = {
    roulette: "Single zero. A number pays 35 to 1, a dozen or column 2 to 1, red, black, odd, even, low and high evens.",
    blackjack: "Dealer stands on every 17. A natural pays 3 to 2, and you can double on your first two cards.",
    slots: `Three reels. Three diamonds pay 500\xD7, and the machine returns ${percent((0, import_slots.slotsReturnToPlayer)())} over time.`,
    hilo: `Call the next card higher or lower. Each right call pays its odds less ${percent(1 - import_hilo.HILO_EDGE)}; cash out any time.`,
    coinflip: `Call it. A right call pays ${import_chance.COINFLIP_RETURN}\xD7 your bet.`,
    dice: `Two dice. Under or over 7 pays ${import_chance.DICE_RETURNS.under}\xD7, exactly 7 pays ${import_chance.DICE_RETURNS.seven}\xD7.`
  };
  const parts = [
    (0, import_containers.text)("## \u{1F3B0} The casino"),
    (0, import_containers.text)(
      settings.enabled ? "Every bet comes straight out of your wallet, and every win goes straight back in." : "**The casino is closed in this server.**"
    ),
    (0, import_containers.divider)(),
    ...import_casinoSettings.CASINO_GAMES.map(
      (game) => (0, import_containers.text)(
        `**${import_casinoSettings.CASINO_GAME_EMOJI[game]} ${import_casinoSettings.CASINO_GAME_LABELS[game]}**${settings.games[game] ? "" : " \xB7 switched off here"}
${lines[game]}`
      )
    ),
    (0, import_containers.divider)(),
    (0, import_containers.text)((0, import_casinoSettings.limitsLine)(settings))
  ];
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "casino", parts }));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  casinoLobby,
  casinoSettingsPanel,
  parseLimits
});
//# sourceMappingURL=casinoSettingsPanel.util.js.map