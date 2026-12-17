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
var shop_exports = {};
__export(shop_exports, {
  default: () => shop_default
});
module.exports = __toCommonJS(shop_exports);
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_economyRepository = require("../database/repositories/economyRepository.js");
var import_economy2 = require("../lib/economy/index.js");
var import_format = require("../lib/format/index.js");
async function balancesFor(guild, userId, account) {
  const member = await guild.members.fetch(userId).catch(() => null);
  return (0, import_economy2.balancesOf)(account, await (0, import_economy2.rolesForSale)(guild, member));
}
async function purchase(state, guild, userId, account) {
  const id = state.selectedId ?? "";
  const guildId = guild.id;
  switch (state.section) {
    case "houses": {
      const house = (0, import_economy2.findHouse)(id);
      if (!house) throw new import_errors.UserFacingError("That house is no longer for sale.");
      if (account.house !== null) throw new import_errors.UserFacingError("You already own a house. Sell it first.");
      if (!await (0, import_economyRepository.debitWallet)(guildId, userId, house.price)) {
        throw new import_errors.UserFacingError("You cannot afford that any more.");
      }
      const moved = await (0, import_economyRepository.fillSlot)(guildId, userId, "house", {
        houseId: house.id,
        name: house.name,
        emoji: house.emoji,
        value: house.price,
        purchasedAt: /* @__PURE__ */ new Date()
      });
      if (!moved) {
        await (0, import_economyRepository.adjustWallet)(guildId, userId, house.price);
        throw new import_errors.UserFacingError("You already own a house, so your money has gone back.");
      }
      return `You bought ${house.emoji} **${house.name}**.`;
    }
    case "businesses": {
      const business = (0, import_economy2.findBusiness)(id);
      if (!business) throw new import_errors.UserFacingError("That business is no longer for sale.");
      if (account.businesses.some((owned) => owned.businessId === business.id)) {
        throw new import_errors.UserFacingError("You already own that business.");
      }
      if (!await (0, import_economyRepository.debitWallet)(guildId, userId, business.price)) {
        throw new import_errors.UserFacingError("You cannot afford that any more.");
      }
      const added = await (0, import_economyRepository.addBusiness)(guildId, userId, {
        businessId: business.id,
        name: business.name,
        emoji: business.emoji,
        level: 1,
        income: business.income,
        purchasedAt: /* @__PURE__ */ new Date(),
        lastCollected: null
      });
      if (!added) {
        await (0, import_economyRepository.adjustWallet)(guildId, userId, business.price);
        throw new import_errors.UserFacingError("You already own that business, so your money has gone back.");
      }
      return `You bought ${business.emoji} **${business.name}**.`;
    }
    case "jobs": {
      const job = (0, import_economy2.findJob)(id);
      if (!job) throw new import_errors.UserFacingError("That job is no longer going.");
      const owned = account.inventory.filter((entry) => entry.quantity > 0).map((entry) => entry.itemId);
      const missing = job.requirements.filter((required) => !owned.includes(required));
      if (missing.length > 0) throw new import_errors.UserFacingError(`You still need: ${missing.join(", ")}.`);
      await (0, import_economyRepository.setFields)(guildId, userId, { job: job.name, jobLevel: 1 });
      return `You are now a ${job.emoji} **${job.name}**.`;
    }
    case "pets": {
      const pet = (0, import_economy2.findPet)(id);
      if (!pet) throw new import_errors.UserFacingError("That pet is no longer available.");
      if (account.pet !== null) throw new import_errors.UserFacingError("You already have a pet. Rehome it first.");
      if (!await (0, import_economyRepository.debitWallet)(guildId, userId, pet.price)) {
        throw new import_errors.UserFacingError("You cannot afford that any more.");
      }
      const adopted = await (0, import_economyRepository.fillSlot)(guildId, userId, "pet", {
        petId: pet.id,
        name: pet.name,
        type: pet.name,
        emoji: pet.emoji,
        happiness: 100,
        hunger: 100,
        purchasedAt: /* @__PURE__ */ new Date(),
        lastFed: null,
        lastWalked: null
      });
      if (!adopted) {
        await (0, import_economyRepository.adjustWallet)(guildId, userId, pet.price);
        throw new import_errors.UserFacingError("You already have a pet, so your money has gone back.");
      }
      return `You adopted ${pet.emoji} **${pet.name}**. Look after it with \`/pet view\`.`;
    }
    case "items": {
      const item = (0, import_economy2.findShopItem)(id);
      if (!item) throw new import_errors.UserFacingError("That item is no longer for sale.");
      if (!await (0, import_economyRepository.debitWallet)(guildId, userId, item.price)) {
        throw new import_errors.UserFacingError("You cannot afford that any more.");
      }
      await (0, import_economyRepository.addInventoryItem)(guildId, userId, {
        itemId: item.id,
        name: item.name,
        emoji: item.emoji,
        quantity: 1
      });
      return `Bought ${item.emoji} **${item.name}** for **${(0, import_format.formatNumber)(item.price)}**.`;
    }
    case "roles": {
      const member = await guild.members.fetch(userId).catch(() => null);
      if (member === null) throw new import_errors.UserFacingError("You are no longer in this server.");
      return (0, import_economy2.buyShopRole)(guild, member, id);
    }
  }
}
var shop_default = (0, import_button.defineButton)({
  id: import_economy2.SHOP_ID,
  ownerOnly: true,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null) return;
    const guildId = guild.id;
    const userId = interaction.user.id;
    const state = (0, import_economy2.decodeShopState)(context.args);
    if (context.action === "pick" && interaction.isStringSelectMenu()) {
      const [picked] = interaction.values;
      await interaction.update(
        (0, import_economy2.shopScreen)(
          { ...state, ...picked !== void 0 ? { selectedId: picked } : {} },
          await balancesFor(guild, userId, await (0, import_economyRepository.requireAccount)(guildId, userId)),
          userId
        )
      );
      return;
    }
    if (!interaction.isButton()) return;
    if (context.action === "nav" || context.action === "page") {
      const { selectedId: _cleared, ...withoutSelection } = state;
      await interaction.update(
        (0, import_economy2.shopScreen)(withoutSelection, await balancesFor(guild, userId, await (0, import_economyRepository.requireAccount)(guildId, userId)), userId)
      );
      return;
    }
    if (context.action === "sell") {
      const account2 = await (0, import_economyRepository.requireAccount)(guildId, userId);
      if (account2.house === null) throw new import_errors.UserFacingError("You do not own a house.");
      const balances = await balancesFor(guild, userId, account2);
      const entry2 = (0, import_economy2.findEntry)({ section: "houses" }, balances, state.selectedId ?? "");
      if (!entry2) throw new import_errors.UserFacingError("That is not something you own.");
      await interaction.update((0, import_economy2.sellConfirmScreen)(entry2, balances, userId, state));
      return;
    }
    if (context.action === "sell-no") {
      await interaction.update(
        (0, import_economy2.shopScreen)(
          { section: "houses", ...state.from ? { from: state.from } : {} },
          await balancesFor(guild, userId, await (0, import_economyRepository.requireAccount)(guildId, userId)),
          userId
        )
      );
      return;
    }
    if (context.action === "sell-yes") {
      const account2 = await (0, import_economyRepository.requireAccount)(guildId, userId);
      if (account2.house === null) throw new import_errors.UserFacingError("You do not own a house.");
      const refund = Math.floor(account2.house.value / 2);
      const name = account2.house.name;
      if (!await (0, import_economyRepository.emptySlot)(guildId, userId, "house", account2.house.houseId)) {
        throw new import_errors.UserFacingError("That house has already been sold.");
      }
      await (0, import_economyRepository.adjustWallet)(guildId, userId, refund);
      const updated2 = await (0, import_economyRepository.requireAccount)(guildId, userId);
      await interaction.update(
        (0, import_economy2.shopScreen)(
          { section: "houses", ...state.from ? { from: state.from } : {} },
          await balancesFor(guild, userId, updated2),
          userId,
          `Sold **${name}** for **${(0, import_format.formatNumber)(refund)}**.`
        )
      );
      return;
    }
    if (context.action !== "buy") return;
    const account = await (0, import_economyRepository.requireAccount)(guildId, userId);
    const entry = (0, import_economy2.findEntry)(state, await balancesFor(guild, userId, account), state.selectedId ?? "");
    if (entry?.blocked !== void 0) throw new import_errors.UserFacingError(entry.blocked);
    const message = await purchase(state, guild, userId, account);
    const updated = await (0, import_economyRepository.requireAccount)(guildId, userId);
    await interaction.update(
      (0, import_economy2.shopScreen)(
        { section: state.section, ...state.from ? { from: state.from } : {} },
        await balancesFor(guild, userId, updated),
        userId,
        message
      )
    );
  }
});
//# sourceMappingURL=shop.js.map