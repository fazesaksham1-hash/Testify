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
var shopScreen_util_exports = {};
__export(shopScreen_util_exports, {
  SHOP_PAGE_SIZE: () => SHOP_PAGE_SIZE,
  balancesOf: () => balancesOf,
  decodeShopState: () => decodeShopState,
  encodeShopState: () => encodeShopState,
  entriesFor: () => entriesFor,
  findEntry: () => findEntry,
  isPetRarity: () => isPetRarity,
  isShopSection: () => isShopSection,
  sellConfirmScreen: () => sellConfirmScreen,
  shopScreen: () => shopScreen
});
module.exports = __toCommonJS(shopScreen_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_economy2 = require("./economy.constants.js");
var import_pets = require("./pets.util.js");
var import_shop = require("./shop.util.js");
var import_format = require("../format/format.util.js");
const SHOP_PAGE_SIZE = 5;
const SECTION_LABELS = {
  items: "Items",
  houses: "Houses",
  businesses: "Businesses",
  jobs: "Jobs",
  pets: "Pets",
  roles: "Roles"
};
const NONE = "-";
const FROM_BALANCE = "bal";
function origin(state) {
  return state.from === "balance" ? { from: "balance" } : {};
}
function isShopSection(value) {
  return import_economy2.SHOP_SECTIONS.includes(value);
}
function isPetRarity(value) {
  return import_economy2.PET_RARITIES.includes(value);
}
function encodeShopState(action, state, ownerId) {
  return (0, import_button.customId)(
    import_economy2.SHOP_ID,
    action,
    state.section,
    state.rarity ?? NONE,
    state.selectedId ?? NONE,
    state.page ?? 0,
    state.from === "balance" ? FROM_BALANCE : NONE,
    ownerId
  );
}
function decodeShopState(args) {
  const [section = "items", rarity = NONE, selectedId = NONE, page = "0", from = NONE] = args;
  const parsed = Number.parseInt(page, 10);
  return {
    section: isShopSection(section) ? section : "items",
    ...rarity !== NONE && isPetRarity(rarity) ? { rarity } : {},
    ...selectedId !== NONE ? { selectedId } : {},
    ...Number.isInteger(parsed) && parsed > 0 ? { page: parsed } : {},
    ...from === FROM_BALANCE ? { from: "balance" } : {}
  };
}
function sectionTabs(state, ownerId) {
  return (0, import_components.row)(
    ...import_economy2.SHOP_SECTIONS.map(
      (section) => (0, import_components.button)({
        id: encodeShopState("nav", { section, ...origin(state) }, ownerId),
        label: SECTION_LABELS[section],
        disabled: section === state.section
      })
    )
  );
}
function petEntry(pet, balances) {
  return {
    id: pet.id,
    name: pet.name,
    emoji: pet.emoji,
    price: pet.price,
    description: pet.description,
    detail: `Feeding costs **${(0, import_format.formatNumber)(pet.feedCost)}** \xB7 Income bonus **+${pet.incomeBonus}**`,
    ...balances.hasPet ? { blocked: "You already have a pet. Rehome it first." } : {}
  };
}
function entriesFor(state, balances) {
  switch (state.section) {
    case "houses":
      return import_shop.HOUSES.map((house) => {
        const isMine = balances.ownsHouse && balances.houseId === house.id;
        return {
          id: house.id,
          name: house.name,
          emoji: house.emoji,
          price: house.price,
          description: house.description,
          detail: `Passive income **${(0, import_format.formatNumber)(house.income)}/hour**`,
          ...isMine ? { owned: true, refund: Math.floor(house.price / 2) } : {},
          ...balances.ownsHouse && !isMine ? { blocked: "You already own a house. Sell it first." } : {}
        };
      });
    case "businesses":
      return import_shop.BUSINESSES.map((business) => ({
        id: business.id,
        name: business.name,
        emoji: business.emoji,
        price: business.price,
        description: business.description,
        detail: `Passive income **${(0, import_format.formatNumber)(business.income)}/hour**`,
        ...balances.ownedBusinessIds.includes(business.id) ? { blocked: "You already own this." } : {}
      }));
    case "jobs": {
      return import_shop.JOBS.map((job) => {
        const missing = job.requirements.filter((id) => !balances.ownedItemIds.includes(id));
        return {
          id: job.id,
          name: job.name,
          emoji: job.emoji,
          price: 0,
          description: job.description,
          detail: `Pays **${(0, import_format.formatNumber)(job.basePay)}** per shift`,
          ...balances.job === job.name ? { blocked: "This is already your job." } : missing.length > 0 ? { blocked: `You need to own: ${missing.join(", ")}` } : {}
        };
      });
    }
    case "pets":
      return (state.rarity === void 0 ? import_pets.ALL_PETS : import_pets.PETS_BY_RARITY[state.rarity]).map(
        (pet) => petEntry(pet, balances)
      );
    case "roles":
      return balances.rolesForSale.map((role) => ({
        id: role.roleId,
        name: role.name,
        emoji: "\u{1F3AD}",
        price: role.price,
        description: "A role in this server, yours to keep.",
        ...role.held ? { blocked: "You already have this role." } : role.problem !== null ? { blocked: role.problem } : {}
      }));
    case "items":
      return import_shop.SHOP_ITEMS.map((item) => ({
        id: item.id,
        name: item.name,
        emoji: item.emoji,
        price: item.price,
        description: item.description,
        ...item.usable ? { detail: "Usable from `/inventory`" } : {}
      }));
  }
}
function findEntry(state, balances, id) {
  return entriesFor(state, balances).find((entry) => entry.id === id);
}
function priceLabel(entry) {
  return entry.price > 0 ? (0, import_format.formatNumber)(entry.price) : "Free";
}
function catalogue(state, balances, ownerId, note) {
  const entries = entriesFor(state, balances);
  const pages = Math.max(1, Math.ceil(entries.length / SHOP_PAGE_SIZE));
  const page = Math.min(Math.max(0, state.page ?? 0), pages - 1);
  const shown = entries.slice(page * SHOP_PAGE_SIZE, page * SHOP_PAGE_SIZE + SHOP_PAGE_SIZE);
  const parts = [
    (0, import_containers.text)(
      `## \u{1F6D2} Shop \u2014 ${SECTION_LABELS[state.section]}
Wallet **${(0, import_format.formatNumber)(balances.wallet)}** \xB7 ${entries.length} for sale`
    ),
    (0, import_containers.divider)()
  ];
  if (note !== void 0) parts.push((0, import_containers.text)(`\u2705 ${note}`), (0, import_containers.divider)());
  for (const entry of shown) {
    const owned = entry.owned === true;
    const hint = owned ? `You own this \xB7 sells for **${(0, import_format.formatNumber)(entry.refund ?? 0)}**` : entry.blocked ?? entry.detail;
    parts.push(
      (0, import_containers.sectionWithButton)(
        `**${entry.emoji} ${entry.name}** \u2014 ${priceLabel(entry)}
${entry.description}${hint !== void 0 ? `
-# ${hint}` : ""}`,
        owned ? (0, import_components.button)({
          id: encodeShopState("sell", { ...state, selectedId: entry.id, page }, ownerId),
          label: "Sell",
          style: import_discord.ButtonStyle.Danger
        }) : (0, import_components.button)({
          id: encodeShopState("buy", { ...state, selectedId: entry.id, page }, ownerId),
          label: entry.blocked !== void 0 ? "Unavailable" : entry.price > 0 ? "Buy" : "Take",
          style: import_discord.ButtonStyle.Success,
          disabled: entry.blocked !== void 0 || balances.wallet < entry.price
        })
      )
    );
  }
  if (shown.length === 0) parts.push((0, import_containers.text)("_Nothing for sale here yet._"));
  parts.push((0, import_containers.divider)());
  if (pages > 1) {
    parts.push(
      (0, import_containers.text)(`-# Page ${page + 1} of ${pages}`),
      // `page` rather than `nav`, so Previous on page 1 cannot share a custom ID with the section's own tab.
      (0, import_components.row)(
        (0, import_components.button)({
          id: encodeShopState("page", { ...state, page: page - 1 }, ownerId),
          label: "Previous",
          disabled: page <= 0
        }),
        (0, import_components.button)({
          id: encodeShopState("page", { ...state, page: page + 1 }, ownerId),
          label: "Next",
          disabled: page >= pages - 1
        })
      )
    );
  }
  parts.push(sectionTabs(state, ownerId));
  if (state.section === "pets") {
    parts.push(
      (0, import_components.row)(
        ...import_economy2.PET_RARITIES.map(
          (rarity) => (0, import_components.button)({
            id: encodeShopState("nav", { section: "pets", rarity, ...origin(state) }, ownerId),
            label: (0, import_format.capitalise)(rarity),
            disabled: rarity === state.rarity
          })
        )
      )
    );
  }
  if (state.from === "balance") {
    parts.push(
      (0, import_components.row)(
        (0, import_components.button)({
          id: (0, import_button.customId)(import_economy2.BALANCE_PANEL_ID, "refresh", ownerId),
          label: "Back to balance",
          emoji: "\u2B05\uFE0F",
          style: import_discord.ButtonStyle.Secondary
        })
      )
    );
  }
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "economy", parts }));
}
function detail(state, balances, entry, ownerId) {
  const affordable = balances.wallet >= entry.price;
  const reason = entry.blocked ?? (affordable ? void 0 : "You cannot afford this yet.");
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      category: "economy",
      parts: [
        (0, import_containers.text)(
          `## ${entry.emoji} ${entry.name}
${entry.description}

**Price** ${priceLabel(entry)}  \xB7  **Wallet** ${(0, import_format.formatNumber)(balances.wallet)}` + (entry.detail !== void 0 ? `
${entry.detail}` : "") + (reason !== void 0 ? `

\u26A0\uFE0F ${reason}` : "")
        ),
        (0, import_containers.divider)(),
        (0, import_components.row)(
          (0, import_components.button)({
            id: encodeShopState("buy", { ...state, selectedId: entry.id }, ownerId),
            label: entry.price > 0 ? `Buy \u2014 ${(0, import_format.formatNumber)(entry.price)}` : "Take this job",
            style: import_discord.ButtonStyle.Success,
            disabled: reason !== void 0
          }),
          (0, import_components.button)({
            id: encodeShopState(
              "nav",
              { section: state.section, ...state.rarity ? { rarity: state.rarity } : {}, ...origin(state) },
              ownerId
            ),
            label: "Back",
            style: import_discord.ButtonStyle.Secondary
          })
        )
      ]
    })
  );
}
function sellConfirmScreen(entry, balances, ownerId, state = { section: "houses" }) {
  const houses = { section: "houses", ...origin(state) };
  const refund = entry.refund ?? 0;
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      category: "economy",
      parts: [
        (0, import_containers.text)(
          `## ${entry.emoji} Sell ${entry.name}?
You paid **${(0, import_format.formatNumber)(entry.price)}** and get **${(0, import_format.formatNumber)(refund)}** back \u2014 half.
-# Wallet after selling: **${(0, import_format.formatNumber)(balances.wallet + refund)}**`
        ),
        (0, import_containers.divider)(),
        (0, import_components.row)(
          (0, import_components.button)({
            id: encodeShopState("sell-yes", houses, ownerId),
            label: `Sell for ${(0, import_format.formatNumber)(refund)}`,
            style: import_discord.ButtonStyle.Danger
          }),
          (0, import_components.button)({
            id: encodeShopState("sell-no", houses, ownerId),
            label: "Keep it",
            style: import_discord.ButtonStyle.Secondary
          })
        )
      ]
    })
  );
}
function shopScreen(state, balances, ownerId, note) {
  if (state.selectedId !== void 0 && note === void 0) {
    const entry = findEntry(state, balances, state.selectedId);
    if (entry) return detail(state, balances, entry, ownerId);
  }
  return catalogue(state, balances, ownerId, note);
}
function balancesOf(account, rolesForSale = []) {
  return {
    wallet: account.wallet,
    ownsHouse: account.house !== null,
    ...account.house !== null ? { houseId: account.house.houseId } : {},
    ownedBusinessIds: account.businesses.map((business) => business.businessId),
    ownedItemIds: account.inventory.filter((entry) => entry.quantity > 0).map((entry) => entry.itemId),
    job: account.job,
    hasPet: account.pet !== null,
    rolesForSale
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SHOP_PAGE_SIZE,
  balancesOf,
  decodeShopState,
  encodeShopState,
  entriesFor,
  findEntry,
  isPetRarity,
  isShopSection,
  sellConfirmScreen,
  shopScreen
});
//# sourceMappingURL=shopScreen.util.js.map