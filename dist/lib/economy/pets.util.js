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
var pets_util_exports = {};
__export(pets_util_exports, {
  ALL_PETS: () => ALL_PETS,
  PETS_BY_RARITY: () => PETS_BY_RARITY,
  decayValue: () => decayValue,
  findPet: () => findPet,
  petStatus: () => petStatus
});
module.exports = __toCommonJS(pets_util_exports);
var import_constants = require("../../config/constants.js");
const PETS_BY_RARITY = {
  common: [
    {
      id: "hamster",
      name: "Hamster",
      description: "A small, furry rodent that loves to run in wheels",
      price: 1e3,
      emoji: "\u{1F439}",
      feedCost: 50,
      incomeBonus: 0,
      happinessBoost: 2,
      rarity: "Common"
    },
    {
      id: "goldfish",
      name: "Goldfish",
      description: "A small, colorful fish that lives in a bowl",
      price: 1500,
      emoji: "\u{1F420}",
      feedCost: 40,
      incomeBonus: 0,
      happinessBoost: 1,
      rarity: "Common"
    },
    {
      id: "guinea_pig",
      name: "Guinea Pig",
      description: "A cute rodent known for its gentle nature",
      price: 2e3,
      emoji: "\u{1F439}",
      feedCost: 60,
      incomeBonus: 0,
      happinessBoost: 3,
      rarity: "Common"
    },
    {
      id: "budgie",
      name: "Budgie",
      description: "A small, colorful bird known for its chirping",
      price: 3e3,
      emoji: "\u{1F426}",
      feedCost: 55,
      incomeBonus: 5,
      happinessBoost: 2,
      rarity: "Common"
    },
    {
      id: "turtle",
      name: "Turtle",
      description: "A slow and steady reptile with a protective shell",
      price: 5e3,
      emoji: "\u{1F422}",
      feedCost: 45,
      incomeBonus: 5,
      happinessBoost: 1,
      rarity: "Common"
    }
  ],
  uncommon: [
    {
      id: "rabbit",
      name: "Rabbit",
      description: "A fluffy hopping animal with long ears",
      price: 7500,
      emoji: "\u{1F430}",
      feedCost: 100,
      incomeBonus: 10,
      happinessBoost: 5,
      rarity: "Uncommon"
    },
    {
      id: "ferret",
      name: "Ferret",
      description: "A playful, mischievous animal known for its curiosity",
      price: 9e3,
      emoji: "\u{1F9A1}",
      feedCost: 120,
      incomeBonus: 12,
      happinessBoost: 7,
      rarity: "Uncommon"
    },
    {
      id: "cockatiel",
      name: "Cockatiel",
      description: "A small parrot with a distinctive crest",
      price: 1e4,
      emoji: "\u{1F99C}",
      feedCost: 110,
      incomeBonus: 15,
      happinessBoost: 5,
      rarity: "Uncommon"
    },
    {
      id: "hedgehog",
      name: "Hedgehog",
      description: "A spiny mammal that rolls into a ball when threatened",
      price: 12e3,
      emoji: "\u{1F994}",
      feedCost: 130,
      incomeBonus: 15,
      happinessBoost: 6,
      rarity: "Uncommon"
    },
    {
      id: "gecko",
      name: "Gecko",
      description: "A small lizard with adhesive toe pads",
      price: 15e3,
      emoji: "\u{1F98E}",
      feedCost: 90,
      incomeBonus: 10,
      happinessBoost: 4,
      rarity: "Uncommon"
    }
  ],
  rare: [
    {
      id: "cat",
      name: "Cat",
      description: "An independent feline companion",
      price: 2e4,
      emoji: "\u{1F431}",
      feedCost: 200,
      incomeBonus: 25,
      happinessBoost: 10,
      rarity: "Rare"
    },
    {
      id: "dog",
      name: "Dog",
      description: "Man's best friend, loyal and playful",
      price: 25e3,
      emoji: "\u{1F436}",
      feedCost: 250,
      incomeBonus: 30,
      happinessBoost: 15,
      rarity: "Rare"
    },
    {
      id: "parrot",
      name: "Parrot",
      description: "A colorful bird known for its ability to mimic speech",
      price: 3e4,
      emoji: "\u{1F99C}",
      feedCost: 300,
      incomeBonus: 35,
      happinessBoost: 12,
      rarity: "Rare"
    },
    {
      id: "snake",
      name: "Snake",
      description: "A slithering reptile with a forked tongue",
      price: 4e4,
      emoji: "\u{1F40D}",
      feedCost: 220,
      incomeBonus: 30,
      happinessBoost: 8,
      rarity: "Rare"
    },
    {
      id: "fox",
      name: "Fox",
      description: "A cunning canid with a bushy tail and pointy ears",
      price: 5e4,
      emoji: "\u{1F98A}",
      feedCost: 275,
      incomeBonus: 40,
      happinessBoost: 12,
      rarity: "Rare"
    }
  ],
  epic: [
    {
      id: "monkey",
      name: "Monkey",
      description: "An intelligent primate known for its playful nature",
      price: 75e3,
      emoji: "\u{1F435}",
      feedCost: 500,
      incomeBonus: 75,
      happinessBoost: 20,
      rarity: "Epic"
    },
    {
      id: "penguin",
      name: "Penguin",
      description: "A flightless bird that thrives in cold environments",
      price: 9e4,
      emoji: "\u{1F427}",
      feedCost: 450,
      incomeBonus: 80,
      happinessBoost: 18,
      rarity: "Epic"
    },
    {
      id: "panda",
      name: "Panda",
      description: "A black and white bear known for eating bamboo",
      price: 1e5,
      emoji: "\u{1F43C}",
      feedCost: 600,
      incomeBonus: 90,
      happinessBoost: 25,
      rarity: "Epic"
    },
    {
      id: "koala",
      name: "Koala",
      description: "A tree-dwelling marsupial from Australia",
      price: 12e4,
      emoji: "\u{1F428}",
      feedCost: 550,
      incomeBonus: 100,
      happinessBoost: 20,
      rarity: "Epic"
    },
    {
      id: "wolf",
      name: "Wolf",
      description: "A wild canine known for its pack mentality",
      price: 15e4,
      emoji: "\u{1F43A}",
      feedCost: 700,
      incomeBonus: 110,
      happinessBoost: 22,
      rarity: "Epic"
    }
  ],
  legendary: [
    {
      id: "lion",
      name: "Lion",
      description: "The king of the jungle with a majestic mane",
      price: 2e5,
      emoji: "\u{1F981}",
      feedCost: 1e3,
      incomeBonus: 150,
      happinessBoost: 30,
      rarity: "Legendary"
    },
    {
      id: "tiger",
      name: "Tiger",
      description: "A large cat with distinctive orange and black stripes",
      price: 3e5,
      emoji: "\u{1F42F}",
      feedCost: 1200,
      incomeBonus: 200,
      happinessBoost: 35,
      rarity: "Legendary"
    },
    {
      id: "dragon",
      name: "Dragon",
      description: "A mythical fire-breathing creature",
      price: 5e5,
      emoji: "\u{1F409}",
      feedCost: 2e3,
      incomeBonus: 500,
      happinessBoost: 50,
      rarity: "Legendary"
    },
    {
      id: "unicorn",
      name: "Unicorn",
      description: "A magical horse with a single horn",
      price: 75e4,
      emoji: "\u{1F984}",
      feedCost: 1500,
      incomeBonus: 400,
      happinessBoost: 45,
      rarity: "Legendary"
    },
    {
      id: "phoenix",
      name: "Phoenix",
      description: "A mythical bird that rises from its own ashes",
      price: 1e6,
      emoji: "\u{1F525}",
      feedCost: 3e3,
      incomeBonus: 1e3,
      happinessBoost: 100,
      rarity: "Legendary"
    }
  ]
};
const ALL_PETS = Object.values(PETS_BY_RARITY).flat();
function findPet(id) {
  return ALL_PETS.find((pet) => pet.id === id);
}
function decayValue(current, since, now = Date.now()) {
  if (since === null) return current;
  const hours = Math.floor((now - since.getTime()) / import_constants.HOUR_MS);
  return Math.max(0, Math.min(100, current - hours));
}
function petStatus(happiness, hunger) {
  if (hunger <= 20) return { mood: "Starving", emoji: "\u{1F628}", needsFood: true, needsWalk: false };
  if (happiness <= 20) return { mood: "Miserable", emoji: "\u{1F622}", needsFood: false, needsWalk: true };
  if (hunger <= 50) return { mood: "Hungry", emoji: "\u{1F37D}\uFE0F", needsFood: true, needsWalk: false };
  if (happiness <= 50) return { mood: "Bored", emoji: "\u{1F610}", needsFood: false, needsWalk: true };
  return { mood: "Happy", emoji: "\u{1F60A}", needsFood: false, needsWalk: false };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ALL_PETS,
  PETS_BY_RARITY,
  decayValue,
  findPet,
  petStatus
});
//# sourceMappingURL=pets.util.js.map