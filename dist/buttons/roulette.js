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
var roulette_exports = {};
__export(roulette_exports, {
  default: () => roulette_default
});
module.exports = __toCommonJS(roulette_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_checks = require("../core/checks.js");
var import_errors = require("../core/errors.js");
var import_casino = require("../lib/casino/index.js");
var import_discord2 = require("../lib/discord/index.js");
function seatOf(interaction) {
  if (interaction.guildId === null) return null;
  const member = interaction.member;
  const name = member !== null && "displayName" in member && typeof member.displayName === "string" ? member.displayName : interaction.user.globalName ?? interaction.user.username;
  return { guildId: interaction.guildId, userId: interaction.user.id, name };
}
async function admit(client, seat) {
  const refused = await (0, import_checks.checkCasinoPlay)(client, seat, "roulette");
  if (refused !== null) throw new import_errors.UserFacingError((0, import_checks.refusalText)(refused));
}
var roulette_default = (0, import_button.defineButton)({
  id: import_casino.ROULETTE_ID,
  async run(interaction, context) {
    const seat = seatOf(interaction);
    if (seat === null) return;
    const [roundId = "", spot] = context.args;
    switch (context.action) {
      case "bet": {
        if (!interaction.isButton()) return;
        const bet = spot === void 0 ? null : (0, import_casino.spotFromKey)(spot);
        if (bet === null) return;
        await admit(context.client, seat);
        const round = await (0, import_casino.placeBets)(context.client, seat, roundId, [bet]);
        await interaction.update((0, import_casino.roundBettingMessage)(await (0, import_casino.tableView)(round)));
        return;
      }
      case "num":
        if (!interaction.isButton()) return;
        await interaction.showModal(
          (0, import_discord2.modalForm)({
            id: import_casino.ROULETTE_ID,
            action: "numset",
            args: [roundId],
            title: "Bet on numbers",
            fields: [
              {
                id: "numbers",
                label: "Which numbers? One chip on each.",
                placeholder: "e.g. 17, or 7 17 32",
                maxLength: 60
              }
            ]
          })
        );
        return;
      case "numset": {
        if (!interaction.isModalSubmit() || !interaction.isFromMessage()) return;
        const numbers = (0, import_casino.parseNumbers)(interaction.fields.getTextInputValue("numbers"));
        if (numbers === null) throw new import_errors.UserFacingError("Give numbers from 0 to 36, like `17` or `7 17 32`.");
        await admit(context.client, seat);
        const round = await (0, import_casino.placeBets)(
          context.client,
          seat,
          roundId,
          numbers.map((number) => ({ kind: "number", number }))
        );
        await interaction.update((0, import_casino.roundBettingMessage)(await (0, import_casino.tableView)(round)));
        return;
      }
      case "chip":
        if (!interaction.isButton()) return;
        await interaction.showModal(
          (0, import_discord2.modalForm)({
            id: import_casino.ROULETTE_ID,
            action: "chipset",
            args: [roundId],
            title: "Change your chip",
            fields: [{ id: "chip", label: "How much is each of your chips?", placeholder: "e.g. 250, half or all" }]
          })
        );
        return;
      case "chipto":
      case "chipset": {
        const amount = context.action === "chipto" ? spot : interaction.isModalSubmit() ? interaction.fields.getTextInputValue("chip") : void 0;
        if (amount === void 0) return;
        const { chip, wallet } = await (0, import_casino.changeChip)(seat, roundId, amount);
        await interaction.reply({ content: (0, import_casino.chipChosenLine)(chip, wallet), flags: import_discord.MessageFlags.Ephemeral });
        return;
      }
      case "spin": {
        if (!interaction.isButton()) return;
        await interaction.deferUpdate();
        await (0, import_casino.spinNow)(context.client, seat, roundId);
        return;
      }
      case "clear": {
        if (!interaction.isButton()) return;
        const { round, refunded } = await (0, import_casino.clearMyBets)(seat, roundId);
        await interaction.update((0, import_casino.roundBettingMessage)(await (0, import_casino.tableView)(round)));
        await interaction.followUp({ content: (0, import_casino.refundLine)(refunded), flags: import_discord.MessageFlags.Ephemeral });
        return;
      }
      case "again": {
        if (!interaction.isButton()) return;
        const chip = Number(roundId);
        const [, access, hostId] = context.args;
        if (!Number.isSafeInteger(chip) || chip <= 0) return;
        const isPrivate = access === "private";
        if (isPrivate && hostId !== seat.userId) {
          throw new import_errors.UserFacingError("That was a private table. Open your own with `/casino roulette`.");
        }
        await admit(context.client, seat);
        const round = await (0, import_casino.openRound)(
          { guildId: seat.guildId, channelId: interaction.channelId, messageId: interaction.message.id },
          { userId: seat.userId, name: seat.name, private: isPrivate },
          chip
        );
        if (round === null) throw new import_errors.UserFacingError("A new round is already starting here.");
        await interaction.update((0, import_casino.roundBettingMessage)(await (0, import_casino.tableView)(round)));
        return;
      }
      default:
        return;
    }
  }
});
//# sourceMappingURL=roulette.js.map