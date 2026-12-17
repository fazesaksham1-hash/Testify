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
var shop_util_exports = {};
__export(shop_util_exports, {
  BUSINESSES: () => BUSINESSES,
  HOUSES: () => HOUSES,
  JOBS: () => JOBS,
  SHOP_ITEMS: () => SHOP_ITEMS,
  findBusiness: () => findBusiness,
  findHouse: () => findHouse,
  findJob: () => findJob,
  findShopItem: () => findShopItem
});
module.exports = __toCommonJS(shop_util_exports);
const SHOP_ITEMS = [
  {
    id: "fishing_rod",
    name: "Fishing Rod",
    description: "Allows you to fish for extra income",
    price: 2500,
    category: "tools",
    emoji: "\u{1F3A3}",
    usable: true,
    useDescription: "Use to catch fish and earn money"
  },
  {
    id: "laptop",
    name: "Laptop",
    description: "Required for certain jobs and enables freelance work",
    price: 5e3,
    category: "tools",
    emoji: "\u{1F4BB}",
    usable: false
  },
  {
    id: "hunting_rifle",
    name: "Hunting Rifle",
    description: "Allows you to hunt for extra income",
    price: 7500,
    category: "tools",
    emoji: "\u{1F52B}",
    usable: true,
    useDescription: "Use to hunt animals and earn money"
  },
  {
    id: "padlock",
    name: "Padlock",
    description: "Protects your wallet from robberies (one-time use)",
    price: 1e3,
    category: "protection",
    emoji: "\u{1F512}",
    usable: false
  },
  {
    id: "bank_upgrade",
    name: "Bank Upgrade",
    description: "Increases your bank capacity by 50% (stackable)",
    price: 1e4,
    category: "upgrades",
    emoji: "\u{1F3E6}",
    usable: true,
    useDescription: "Increases your bank capacity"
  }
];
const HOUSES = [
  {
    id: "small_apartment",
    name: "Small Apartment",
    description: "A modest place to call home",
    price: 25e3,
    income: 100,
    emoji: "\u{1F3E2}"
  },
  {
    id: "suburban_house",
    name: "Suburban House",
    description: "A comfortable home in the suburbs",
    price: 75e3,
    income: 250,
    emoji: "\u{1F3E1}"
  },
  {
    id: "beach_house",
    name: "Beach House",
    description: "A beautiful house with ocean views",
    price: 15e4,
    income: 500,
    emoji: "\u{1F3D6}\uFE0F"
  },
  {
    id: "mansion",
    name: "Mansion",
    description: "A luxury home with all amenities",
    price: 5e5,
    income: 1500,
    emoji: "\u{1F3F0}"
  }
];
const BUSINESSES = [
  {
    id: "coffee_shop",
    name: "Coffee Shop",
    description: "A small caf\xE9 that generates passive income",
    price: 5e4,
    income: 200,
    emoji: "\u2615"
  },
  {
    id: "restaurant",
    name: "Restaurant",
    description: "A popular eatery that generates good passive income",
    price: 15e4,
    income: 750,
    emoji: "\u{1F37D}\uFE0F"
  },
  {
    id: "supermarket",
    name: "Supermarket",
    description: "A large store with steady passive income",
    price: 3e5,
    income: 1200,
    emoji: "\u{1F6D2}"
  },
  {
    id: "tech_company",
    name: "Tech Company",
    description: "A high-value business with significant passive income",
    price: 1e6,
    income: 5e3,
    emoji: "\u{1F4F1}"
  }
];
const JOBS = [
  {
    id: "cashier",
    name: "Cashier",
    description: "Entry level job with minimal requirements",
    basePay: 250,
    requirements: [],
    emoji: "\u{1F4B0}"
  },
  {
    id: "delivery_driver",
    name: "Delivery Driver",
    description: "Deliver goods around the city",
    basePay: 400,
    requirements: [],
    emoji: "\u{1F69A}"
  },
  {
    id: "programmer",
    name: "Programmer",
    description: "Write code for companies",
    basePay: 800,
    requirements: ["laptop"],
    emoji: "\u{1F4BB}"
  },
  {
    id: "doctor",
    name: "Doctor",
    description: "Save lives, earn big",
    basePay: 1500,
    requirements: ["laptop"],
    emoji: "\u{1F468}\u200D\u2695\uFE0F"
  }
];
function findShopItem(id) {
  return SHOP_ITEMS.find((item) => item.id === id);
}
function findHouse(id) {
  return HOUSES.find((house) => house.id === id);
}
function findBusiness(id) {
  return BUSINESSES.find((business) => business.id === id);
}
function findJob(id) {
  return JOBS.find((job) => job.id === id);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BUSINESSES,
  HOUSES,
  JOBS,
  SHOP_ITEMS,
  findBusiness,
  findHouse,
  findJob,
  findShopItem
});
//# sourceMappingURL=shop.util.js.map