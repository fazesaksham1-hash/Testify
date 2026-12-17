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
var casino_command_exports = {};
__export(casino_command_exports, {
  default: () => casino_command_default
});
module.exports = __toCommonJS(casino_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_casinoRepository = require("../../database/repositories/casinoRepository.js");
var import_casinoStatsRepository = require("../../database/repositories/casinoStatsRepository.js");
var import_casino = require("../../lib/casino/index.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_shared = require("@testify/shared");
const AMOUNT = {
  name: "amount",
  description: "How much to bet: a number, `half` or `all`.",
  type: "string",
  required: true
};
function playerOf(interaction) {
  return { guildId: (0, import_command.inGuild)(interaction).id, userId: interaction.user.id };
}
async function rememberTable(interaction, hand) {
  if (hand === null || interaction.channel === null) return;
  const sent = await interaction.fetchReply();
  await (0, import_casinoRepository.attachHandMessage)(hand, interaction.channel.id, sent.id);
}
var casino_command_default = (0, import_command.defineCommand)({
  name: import_casino.CASINO_COMMAND,
  description: "Roulette, blackjack, slots and more, played with your wallet.",
  category: "casino",
  guildOnly: true,
  cooldown: 3e3,
  subcommands: [
    {
      name: "roulette",
      description: "Opens a roulette table. Public by default, so anybody in the channel can join.",
      aliases: ["roulette"],
      options: [
        {
          name: "table",
          description: "Public lets anybody in the channel bet; private keeps the table to you.",
          type: "string",
          choices: [
            { name: "Public: anybody can join", value: "public" },
            { name: "Private: only you", value: "private" }
          ]
        }
      ],
      async run(interaction) {
        const player = playerOf(interaction);
        const channel = (0, import_command.inTextChannel)(interaction);
        const chip = (0, import_casino.openingChip)(await (0, import_casino.readCasinoSettings)(player.guildId));
        const host = {
          userId: player.userId,
          name: (0, import_command.asMember)(interaction).displayName,
          private: interaction.options.getString("table") === "private"
        };
        const round = await (0, import_casino.openRound)({ guildId: player.guildId, channelId: channel.id, messageId: null }, host, chip);
        if (round === null) throw new import_errors.UserFacingError("Could not open a roulette table. Try again.");
        await (0, import_discord2.reply)(interaction, (0, import_casino.roundBettingMessage)(await (0, import_casino.tableView)(round)));
        await (0, import_casino.rememberRoundMessage)(String(round._id), (await interaction.fetchReply()).id);
      }
    },
    {
      name: "blackjack",
      description: "Plays a hand of blackjack against the dealer.",
      aliases: ["blackjack", "bj"],
      options: [AMOUNT],
      async run(interaction) {
        const { view, hand } = await (0, import_casino.startBlackjack)(
          playerOf(interaction),
          interaction.options.getString("amount", true)
        );
        await (0, import_discord2.reply)(interaction, (0, import_casino.blackjackMessage)(view, interaction.user.id));
        await rememberTable(interaction, hand);
      }
    },
    {
      name: "slots",
      description: "Spins a three-reel slot machine.",
      aliases: ["slots"],
      options: [AMOUNT],
      async run(interaction, client) {
        await (0, import_casino.playInstant)(
          interaction,
          client,
          playerOf(interaction),
          interaction.options.getString("amount", true),
          (stake) => (0, import_casino.slotsOutcome)(stake)
        );
      }
    },
    {
      name: "hilo",
      description: "Calls each next card higher or lower, and cashes out whenever you like.",
      aliases: ["hilo"],
      options: [AMOUNT],
      async run(interaction) {
        const { view, hand } = await (0, import_casino.startHiLoHand)(
          playerOf(interaction),
          interaction.options.getString("amount", true)
        );
        await (0, import_discord2.reply)(interaction, (0, import_casino.hiloMessage)(view, interaction.user.id));
        await rememberTable(interaction, hand);
      }
    },
    {
      name: "coinflip",
      description: "Calls a coin toss.",
      aliases: ["coinflip", "gamble"],
      options: [
        AMOUNT,
        {
          name: "call",
          description: "Heads or tails.",
          type: "string",
          choices: [
            { name: "Heads", value: "heads" },
            { name: "Tails", value: "tails" }
          ]
        }
      ],
      async run(interaction, client) {
        const call = interaction.options.getString("call")?.toLowerCase() === "tails" ? "tails" : "heads";
        await (0, import_casino.playInstant)(
          interaction,
          client,
          playerOf(interaction),
          interaction.options.getString("amount", true),
          (stake) => (0, import_casino.coinflipOutcome)(call, stake)
        );
      }
    },
    {
      name: "dice",
      description: "Rolls two dice: bet under 7, over 7, or exactly 7.",
      aliases: ["dice"],
      options: [
        AMOUNT,
        {
          name: "bet",
          description: "Where the total lands.",
          type: "string",
          required: true,
          choices: [
            { name: "Under 7", value: "under" },
            { name: "Exactly 7", value: "seven" },
            { name: "Over 7", value: "over" }
          ]
        }
      ],
      async run(interaction, client) {
        const bet = interaction.options.getString("bet", true).toLowerCase();
        if (bet !== "under" && bet !== "seven" && bet !== "over") {
          throw new import_errors.UserFacingError("Bet `under`, `seven` or `over`.");
        }
        await (0, import_casino.playInstant)(
          interaction,
          client,
          playerOf(interaction),
          interaction.options.getString("amount", true),
          (stake) => (0, import_casino.diceOutcome)(bet, stake)
        );
      }
    },
    {
      name: "info",
      private: true,
      description: "Shows every game, what it pays, and this server's bet limits.",
      async run(interaction) {
        await (0, import_discord2.reply)(interaction, (0, import_casino.casinoLobby)(await (0, import_casino.readCasinoSettings)((0, import_command.inGuild)(interaction).id)));
      }
    },
    {
      name: import_casino.CASINO_STATS_SUBCOMMAND,
      description: "Shows what this server has gambled, won and lost, for the whole casino or one game.",
      options: [
        {
          name: "game",
          description: "One game's stats instead of the whole casino.",
          type: "string",
          choices: import_casino.CASINO_GAMES.map((game) => ({ name: import_casino.CASINO_GAME_LABELS[game], value: game }))
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const picked = interaction.options.getString("game");
        const game = picked !== null && (0, import_shared.isCasinoGame)(picked) ? picked : null;
        const report = await (0, import_casinoStatsRepository.readCasinoStats)(guild.id, game, interaction.user.id);
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_casino.casinoStatsEmbed)(report, { game, guildName: guild.name })] });
      }
    },
    {
      name: import_casino.CASINO_SETTINGS_SUBCOMMAND,
      private: true,
      description: "Opens or closes the casino, switches games on and off, and sets the bet limits.",
      permissions: [import_discord.PermissionFlagsBits.ManageGuild],
      async run(interaction) {
        await (0, import_discord2.reply)(
          interaction,
          (0, import_casino.casinoSettingsPanel)(await (0, import_casino.readCasinoSettings)((0, import_command.inGuild)(interaction).id), interaction.user.id)
        );
      }
    }
  ]
});
//# sourceMappingURL=casino.command.js.map