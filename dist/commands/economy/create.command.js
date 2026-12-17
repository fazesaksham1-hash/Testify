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
var create_command_exports = {};
__export(create_command_exports, {
  default: () => create_command_default
});
module.exports = __toCommonJS(create_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_tuningRepository = require("../../database/repositories/tuningRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var import_format = require("../../lib/format/index.js");
var import_shared = require("@testify/shared");
var create_command_default = (0, import_command.defineCommand)({
  name: "economy",
  description: "Manages your economy account.",
  category: "economy",
  private: true,
  guildOnly: true,
  subcommands: [
    {
      name: "create",
      description: "Open an economy account in this server.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const account = await (0, import_economyRepository.createAccount)(guild.id, interaction.user.id);
        if (!account) throw new import_errors.UserFacingError("You already have an account here.");
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.successEmbed)(
              `Your account is open with **${(0, import_format.formatNumber)(account.wallet)}** in your wallet. Try \`/daily\` next.`
            )
          ]
        });
      }
    },
    {
      name: "delete",
      description: "Close your account and erase your balance.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const deleted = await (0, import_economyRepository.deleteAccount)(guild.id, interaction.user.id);
        if (!deleted) throw new import_errors.UserFacingError("You do not have an account here.");
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)("Your economy account has been deleted.")] });
      }
    },
    {
      name: "settings",
      description: "Sets this server's pay, starting money, robbing and XP rate.",
      permissions: [import_discord.PermissionFlagsBits.ManageGuild],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        await (0, import_discord2.reply)(interaction, (0, import_economy.tuningPanel)(await (0, import_tuningRepository.getTuning)(guild.id), interaction.user.id));
      }
    },
    {
      name: "shop-role",
      description: "Puts a role on sale in the shop, changes its price, or takes it off with a price of 0.",
      permissions: [import_discord.PermissionFlagsBits.ManageRoles],
      options: [
        { name: "role", description: "The role to sell.", type: "role", required: true },
        {
          name: "price",
          description: "What it costs. 0 takes it off sale.",
          type: "integer",
          required: true,
          min: 0,
          max: import_shared.SHOP_ROLE_LIMITS.maxPrice
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const role = interaction.options.getRole("role", true);
        const price = interaction.options.getInteger("price", true);
        const actor = (0, import_command.asMember)(interaction);
        if (price === 0) {
          await (0, import_economy.withdrawShopRole)(guild, actor, role.id);
          await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`**${role.name}** is no longer for sale.`)] });
          return;
        }
        await (0, import_economy.sellShopRole)(guild, actor, role.id, price, interaction.user.id);
        await (0, import_discord2.reply)(interaction, {
          embeds: [(0, import_discord2.successEmbed)(`**${role.name}** is on sale in the shop for **${(0, import_format.formatNumber)(price)}**.`)]
        });
      }
    },
    {
      name: "status",
      description: "Check whether you have an account.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const account = await (0, import_economyRepository.findAccount)(guild.id, interaction.user.id);
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "economy",
              title: "Account status",
              description: account ? `Open since <t:${Math.floor(account.createdAt.getTime() / 1e3)}:D>.` : "You do not have an account yet. Use `/economy create`."
            })
          ]
        });
      }
    }
  ]
});
//# sourceMappingURL=create.command.js.map