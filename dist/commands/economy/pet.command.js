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
var pet_command_exports = {};
__export(pet_command_exports, {
  default: () => pet_command_default
});
module.exports = __toCommonJS(pet_command_exports);
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var import_format = require("../../lib/format/index.js");
const GONE = "Your pet has just been rehomed, so nothing changed.";
const NO_PET = "You do not have a pet yet. Adopt one with `/pet shop`.";
var pet_command_default = (0, import_command.defineCommand)({
  name: "pet",
  description: "Looks after your pet. Adopt one from the shop.",
  category: "economy",
  guildOnly: true,
  subcommands: [
    {
      name: "shop",
      private: true,
      description: "Browse the pets for sale.",
      options: [
        {
          name: "rarity",
          description: "Which tier to browse.",
          type: "string",
          choices: import_economy.PET_RARITIES.map((rarity) => ({ name: rarity, value: rarity }))
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const rarity = interaction.options.getString("rarity") ?? "common";
        const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
        await (0, import_discord.reply)(
          interaction,
          (0, import_economy.shopScreen)(
            { section: "pets", ...(0, import_economy.isPetRarity)(rarity) ? { rarity } : {} },
            (0, import_economy.balancesOf)(account),
            interaction.user.id
          )
        );
      }
    },
    {
      name: "rename",
      private: true,
      description: "Give your pet a name of your own.",
      options: [{ name: "name", description: "What to call it.", type: "string", required: true, maxLength: 32 }],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
        const pet = account.pet;
        if (!pet?.petId) throw new import_errors.UserFacingError(NO_PET);
        const name = interaction.options.getString("name", true).trim();
        if (name.length === 0) throw new import_errors.UserFacingError("Give it an actual name.");
        if (!await (0, import_economyRepository.updatePet)(guild.id, interaction.user.id, pet.petId, { name })) throw new import_errors.UserFacingError(GONE);
        await (0, import_discord.reply)(interaction, { embeds: [(0, import_discord.successEmbed)(`${pet.emoji ?? ""} is now called **${name}**.`)] });
      }
    },
    {
      name: "rehome",
      private: true,
      description: "Rehome your pet for half of what you paid.",
      aliases: ["rehome"],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
        const pet = account.pet;
        if (!pet?.petId) throw new import_errors.UserFacingError("You do not have a pet to rehome.");
        const species = (0, import_economy.findPet)(pet.petId);
        const refund = Math.floor((species?.price ?? 0) / 2);
        if (!await (0, import_economyRepository.emptySlot)(guild.id, interaction.user.id, "pet", pet.petId)) throw new import_errors.UserFacingError(GONE);
        if (refund > 0) await (0, import_economyRepository.adjustWallet)(guild.id, interaction.user.id, refund);
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.successEmbed)(
              `${pet.emoji ?? ""} **${pet.name ?? "Your pet"}** has found a new home. You received **${(0, import_format.formatNumber)(refund)}**.`
            )
          ]
        });
      }
    },
    {
      name: "view",
      description: "Check on your pet.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
        const pet = account.pet;
        if (!pet?.petId) throw new import_errors.UserFacingError(NO_PET);
        const happiness = (0, import_economy.decayValue)(pet.happiness, pet.lastWalked);
        const hunger = (0, import_economy.decayValue)(pet.hunger, pet.lastFed);
        const status = (0, import_economy.petStatus)(happiness, hunger);
        const species = (0, import_economy.findPet)(pet.petId);
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.embed)({
              category: "economy",
              title: `${pet.emoji ?? ""} ${pet.name ?? "Your pet"}`,
              description: `${status.emoji} **${status.mood}**`,
              fields: [
                { name: "Species", value: species?.name ?? pet.type ?? "Unknown", inline: true },
                { name: "Rarity", value: species?.rarity ?? "Unknown", inline: true },
                { name: "Income bonus", value: `+${species?.incomeBonus ?? 0}`, inline: true },
                { name: "Happiness", value: `${(0, import_format.progressBar)(happiness, 100, 12)} ${happiness}%` },
                { name: "Fullness", value: `${(0, import_format.progressBar)(hunger, 100, 12)} ${hunger}%` },
                {
                  name: "Adopted",
                  value: pet.purchasedAt ? (0, import_format.discordTime)(pet.purchasedAt, "R") : "Unknown",
                  inline: true
                }
              ]
            })
          ]
        });
      }
    },
    {
      name: "feed",
      private: true,
      description: "Feed your pet.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
        const pet = account.pet;
        if (!pet?.petId) throw new import_errors.UserFacingError(NO_PET);
        const species = (0, import_economy.findPet)(pet.petId);
        const cost = species?.feedCost ?? 50;
        const paid = await (0, import_economyRepository.debitWallet)(guild.id, interaction.user.id, cost);
        if (!paid) throw new import_errors.UserFacingError(import_strings.strings.economy.insufficientWallet(cost - account.wallet));
        if (!await (0, import_economyRepository.updatePet)(guild.id, interaction.user.id, pet.petId, { hunger: 100, lastFed: /* @__PURE__ */ new Date() })) {
          await (0, import_economyRepository.adjustWallet)(guild.id, interaction.user.id, cost);
          throw new import_errors.UserFacingError(GONE);
        }
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.successEmbed)(`You fed ${pet.emoji ?? ""} **${pet.name ?? "your pet"}** for **${(0, import_format.formatNumber)(cost)}**.`)
          ]
        });
      }
    },
    {
      name: "walk",
      private: true,
      description: "Take your pet out and cheer it up.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
        const pet = account.pet;
        if (!pet?.petId) throw new import_errors.UserFacingError(NO_PET);
        const species = (0, import_economy.findPet)(pet.petId);
        const happiness = Math.min(
          100,
          (0, import_economy.decayValue)(pet.happiness, pet.lastWalked) + (species?.happinessBoost ?? 2) * 10
        );
        if (!await (0, import_economyRepository.updatePet)(guild.id, interaction.user.id, pet.petId, { happiness, lastWalked: /* @__PURE__ */ new Date() })) {
          throw new import_errors.UserFacingError(GONE);
        }
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.successEmbed)(
              `You took ${pet.emoji ?? ""} **${pet.name ?? "your pet"}** out. Happiness is now **${happiness}%**.`
            )
          ]
        });
      }
    }
  ]
});
//# sourceMappingURL=pet.command.js.map