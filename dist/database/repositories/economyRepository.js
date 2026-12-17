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
var economyRepository_exports = {};
__export(economyRepository_exports, {
  addBusiness: () => addBusiness,
  addInventoryItem: () => addInventoryItem,
  adjustBank: () => adjustBank,
  adjustWallet: () => adjustWallet,
  claimCooldown: () => claimCooldown,
  claimDailySlot: () => claimDailySlot,
  countAccounts: () => countAccounts,
  countGlobalAccounts: () => countGlobalAccounts,
  createAccount: () => createAccount,
  creditBank: () => creditBank,
  debitBank: () => debitBank,
  debitWallet: () => debitWallet,
  deleteAccount: () => deleteAccount,
  deposit: () => deposit,
  emptySlot: () => emptySlot,
  fillSlot: () => fillSlot,
  findAccount: () => findAccount,
  getEconomyRank: () => getEconomyRank,
  getEconomyStanding: () => getEconomyStanding,
  getGlobalLeaderboard: () => getGlobalLeaderboard,
  getGlobalRank: () => getGlobalRank,
  getGlobalStanding: () => getGlobalStanding,
  getGuildTotals: () => getGuildTotals,
  getLeaderboard: () => getLeaderboard,
  getOrCreateAccount: () => getOrCreateAccount,
  incomeEarners: () => incomeEarners,
  incrementCounters: () => incrementCounters,
  removeInventoryItem: () => removeInventoryItem,
  requireAccount: () => requireAccount,
  resetGuild: () => resetGuild,
  setCooldown: () => setCooldown,
  setFields: () => setFields,
  transfer: () => transfer,
  updatePet: () => updatePet,
  withdraw: () => withdraw
});
module.exports = __toCommonJS(economyRepository_exports);
var import_constants = require("../../config/constants.js");
var import_strings = require("../../config/strings.js");
var import_errors = require("../../core/errors.js");
var import_economy = require("../models/economy.schema.js");
var import_tuningRepository = require("./tuningRepository.js");
const LEAN = { lean: true, returnDocument: "after" };
async function getOrCreateAccount(guildId, userId) {
  return import_economy.Economy.findOneAndUpdate(
    { guildId, userId },
    {
      $setOnInsert: { guildId, userId, wallet: (await (0, import_tuningRepository.getTuning)(guildId)).startingWallet, bank: import_constants.ECONOMY.startingBank }
    },
    { ...LEAN, upsert: true, setDefaultsOnInsert: true }
  ).exec();
}
async function findAccount(guildId, userId) {
  return import_economy.Economy.findOne({ guildId, userId }).lean().exec();
}
async function requireAccount(guildId, userId) {
  const account = await findAccount(guildId, userId);
  if (!account) throw new import_errors.UserFacingError(import_strings.strings.economy.noAccount);
  return account;
}
async function accountExists(guildId, userId) {
  return await import_economy.Economy.exists({ guildId, userId }) !== null;
}
async function createAccount(guildId, userId) {
  if (await accountExists(guildId, userId)) return null;
  return getOrCreateAccount(guildId, userId);
}
async function deleteAccount(guildId, userId) {
  const result = await import_economy.Economy.deleteOne({ guildId, userId }).exec();
  return result.deletedCount > 0;
}
const ADJUST_ATTEMPTS = 3;
async function adjustBalance(field, guildId, userId, delta) {
  for (let attempt = 0; attempt < ADJUST_ATTEMPTS; attempt += 1) {
    await getOrCreateAccount(guildId, userId);
    const account = await import_economy.Economy.findOneAndUpdate(
      { guildId, userId },
      { $inc: { [field]: delta } },
      LEAN
    ).exec();
    if (account !== null) return account;
  }
  throw new Error(`The ${field} of ${userId} in ${guildId} could not be changed: the account kept being deleted.`);
}
async function adjustWallet(guildId, userId, delta) {
  return adjustBalance("wallet", guildId, userId, delta);
}
async function adjustBank(guildId, userId, delta) {
  return adjustBalance("bank", guildId, userId, delta);
}
function refuseNegative(amount) {
  if (!Number.isFinite(amount) || amount < 0)
    throw new Error(`Refused to debit ${String(amount)}: a debit is never negative.`);
}
async function debitWallet(guildId, userId, amount) {
  refuseNegative(amount);
  return import_economy.Economy.findOneAndUpdate({ guildId, userId, wallet: { $gte: amount } }, { $inc: { wallet: -amount } }, LEAN).lean().exec();
}
async function debitBank(guildId, userId, amount) {
  refuseNegative(amount);
  return import_economy.Economy.findOneAndUpdate({ guildId, userId, bank: { $gte: amount } }, { $inc: { bank: -amount } }, LEAN).lean().exec();
}
async function deposit(guildId, userId, amount) {
  refuseNegative(amount);
  return import_economy.Economy.findOneAndUpdate(
    { guildId, userId, wallet: { $gte: amount } },
    { $inc: { wallet: -amount, bank: amount } },
    LEAN
  ).lean().exec();
}
async function withdraw(guildId, userId, amount) {
  refuseNegative(amount);
  return import_economy.Economy.findOneAndUpdate(
    { guildId, userId, bank: { $gte: amount } },
    { $inc: { bank: -amount, wallet: amount } },
    LEAN
  ).lean().exec();
}
async function transfer(guildId, fromId, toId, amount) {
  await getOrCreateAccount(guildId, toId);
  const debited = await debitWallet(guildId, fromId, amount);
  if (!debited) return false;
  try {
    await adjustWallet(guildId, toId, amount);
    return true;
  } catch (error) {
    await adjustWallet(guildId, fromId, amount);
    throw error;
  }
}
const COOLDOWN_FIELDS = {
  daily: "lastDaily",
  work: "lastWorked",
  rob: "lastRobbed",
  heist: "lastHeist",
  beg: "lastBegged"
};
function incomeEarners() {
  return import_economy.Economy.find({ $or: [{ house: { $ne: null } }, { "businesses.0": { $exists: true } }] }).select({ guildId: 1, userId: 1, house: 1, businesses: 1 }).lean().cursor();
}
async function creditBank(guildId, userId, amount) {
  await import_economy.Economy.updateOne({ guildId, userId }, { $inc: { bank: amount } }).exec();
}
async function setCooldown(guildId, userId, key, at = /* @__PURE__ */ new Date()) {
  await import_economy.Economy.updateOne({ guildId, userId }, { $set: { [COOLDOWN_FIELDS[key]]: at } }).exec();
}
async function claimCooldown(guildId, userId, key, readAt, at) {
  const field = COOLDOWN_FIELDS[key];
  const result = await import_economy.Economy.updateOne({ guildId, userId, [field]: readAt }, { $set: { [field]: at } }).exec();
  return result.modifiedCount === 1;
}
async function incrementCounters(guildId, userId, counters) {
  await import_economy.Economy.updateOne({ guildId, userId }, { $inc: counters }).exec();
}
async function getLeaderboard(guildId, limit, field = "total", skip = 0) {
  if (field === "total") {
    return import_economy.Economy.aggregate([
      { $match: { guildId } },
      { $addFields: { total: { $add: ["$wallet", "$bank"] } } },
      { $sort: { total: -1, _id: 1 } },
      { $skip: skip },
      { $limit: limit }
    ]).exec();
  }
  const accounts = await import_economy.Economy.find({ guildId }).sort({ [field]: -1, _id: 1 }).skip(skip).limit(limit).lean().exec();
  return accounts.map((account) => ({ ...account, total: account.wallet + account.bank }));
}
async function countAccounts(guildId) {
  return import_economy.Economy.countDocuments({ guildId }).exec();
}
async function getEconomyRank(guildId, userId, field = "total") {
  return (await getEconomyStanding(guildId, userId, field))?.rank ?? null;
}
async function getEconomyStanding(guildId, userId, field = "total") {
  const account = await findAccount(guildId, userId);
  if (!account) return null;
  const standing = { userId, wallet: account.wallet, bank: account.bank, total: account.wallet + account.bank };
  const [result] = await import_economy.Economy.aggregate([
    { $match: { guildId } },
    { $addFields: { total: { $add: ["$wallet", "$bank"] } } },
    { $match: { [field]: { $gt: standing[field] } } },
    { $count: "ahead" }
  ]).exec();
  return { ...standing, rank: (result?.ahead ?? 0) + 1 };
}
function combined(guildIds) {
  return [
    { $match: { guildId: { $in: [...guildIds] } } },
    { $group: { _id: "$userId", wallet: { $sum: "$wallet" }, bank: { $sum: "$bank" } } },
    { $addFields: { total: { $add: ["$wallet", "$bank"] } } }
  ];
}
async function getGlobalLeaderboard(guildIds, limit, field = "total", skip = 0) {
  return import_economy.Economy.aggregate([
    ...combined(guildIds),
    // `_id` is the user id here, which still makes the order total between equal balances.
    { $sort: { [field]: -1, _id: 1 } },
    { $skip: skip },
    { $limit: limit },
    { $project: { _id: 0, userId: "$_id", wallet: 1, bank: 1, total: 1 } }
  ]).exec();
}
async function countGlobalAccounts(guildIds) {
  const [result] = await import_economy.Economy.aggregate([...combined(guildIds), { $count: "people" }]).exec();
  return result?.people ?? 0;
}
async function getGlobalRank(guildIds, userId, field = "total") {
  return (await getGlobalStanding(guildIds, userId, field))?.rank ?? null;
}
async function getGlobalStanding(guildIds, userId, field = "total") {
  const [mine] = await import_economy.Economy.aggregate([
    { $match: { guildId: { $in: [...guildIds] }, userId } },
    { $group: { _id: "$userId", wallet: { $sum: "$wallet" }, bank: { $sum: "$bank" } } },
    { $addFields: { total: { $add: ["$wallet", "$bank"] } } }
  ]).exec();
  if (mine === void 0) return null;
  const [result] = await import_economy.Economy.aggregate([
    ...combined(guildIds),
    { $match: { [field]: { $gt: mine[field] } } },
    { $count: "ahead" }
  ]).exec();
  return { userId, wallet: mine.wallet, bank: mine.bank, total: mine.total, rank: (result?.ahead ?? 0) + 1 };
}
async function getGuildTotals(guildId) {
  const [totals] = await import_economy.Economy.aggregate([
    { $match: { guildId } },
    { $group: { _id: null, accounts: { $sum: 1 }, wallet: { $sum: "$wallet" }, bank: { $sum: "$bank" } } }
  ]).exec();
  const [richest] = await getLeaderboard(guildId, 1);
  return {
    accounts: totals?.accounts ?? 0,
    wallet: totals?.wallet ?? 0,
    bank: totals?.bank ?? 0,
    richest: richest ?? null
  };
}
async function addInventoryItem(guildId, userId, item) {
  const stack = () => import_economy.Economy.findOneAndUpdate(
    { guildId, userId, "inventory.itemId": item.itemId },
    { $inc: { "inventory.$.quantity": item.quantity } },
    LEAN
  ).lean().exec();
  const push = () => import_economy.Economy.findOneAndUpdate(
    { guildId, userId, "inventory.itemId": { $ne: item.itemId } },
    { $push: { inventory: { ...item, purchasedAt: item.purchasedAt ?? /* @__PURE__ */ new Date() } } },
    LEAN
  ).lean().exec();
  for (let round = 0; round < 2; round += 1) {
    const added = await stack() ?? await push();
    if (added) return added;
  }
  return null;
}
async function removeInventoryItem(guildId, userId, itemId, quantity = 1) {
  const updated = await import_economy.Economy.findOneAndUpdate(
    { guildId, userId, inventory: { $elemMatch: { itemId, quantity: { $gte: quantity } } } },
    { $inc: { "inventory.$.quantity": -quantity } },
    LEAN
  ).lean().exec();
  if (!updated) return null;
  await import_economy.Economy.updateOne({ guildId, userId }, { $pull: { inventory: { quantity: { $lte: 0 } } } }).exec();
  return findAccount(guildId, userId);
}
async function setFields(guildId, userId, fields) {
  return import_economy.Economy.findOneAndUpdate(
    { guildId, userId },
    { $set: fields },
    { ...LEAN, upsert: true }
  ).exec();
}
const SLOT_ID = { house: "house.houseId", pet: "pet.petId" };
async function fillSlot(guildId, userId, slot, value) {
  const result = await import_economy.Economy.updateOne({ guildId, userId, [slot]: null }, { $set: { [slot]: value } }).exec();
  return result.modifiedCount === 1;
}
async function emptySlot(guildId, userId, slot, id) {
  const result = await import_economy.Economy.updateOne({ guildId, userId, [SLOT_ID[slot]]: id }, { $set: { [slot]: null } }).exec();
  return result.modifiedCount === 1;
}
async function updatePet(guildId, userId, petId, fields) {
  const changes = Object.fromEntries(Object.entries(fields).map(([field, value]) => [`pet.${field}`, value]));
  const result = await import_economy.Economy.updateOne({ guildId, userId, [SLOT_ID.pet]: petId }, { $set: changes }).exec();
  return result.matchedCount === 1;
}
async function addBusiness(guildId, userId, business) {
  const result = await import_economy.Economy.updateOne(
    { guildId, userId, "businesses.businessId": { $ne: business.businessId } },
    { $push: { businesses: business } }
  ).exec();
  return result.modifiedCount === 1;
}
async function claimDailySlot(guildId, userId, readAt, at, streak) {
  const result = await import_economy.Economy.updateOne(
    { guildId, userId, lastDaily: readAt },
    { $set: { lastDaily: at, dailyStreak: streak } }
  ).exec();
  return result.modifiedCount === 1;
}
async function resetGuild(guildId) {
  const result = await import_economy.Economy.deleteMany({ guildId }).exec();
  return result.deletedCount;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addBusiness,
  addInventoryItem,
  adjustBank,
  adjustWallet,
  claimCooldown,
  claimDailySlot,
  countAccounts,
  countGlobalAccounts,
  createAccount,
  creditBank,
  debitBank,
  debitWallet,
  deleteAccount,
  deposit,
  emptySlot,
  fillSlot,
  findAccount,
  getEconomyRank,
  getEconomyStanding,
  getGlobalLeaderboard,
  getGlobalRank,
  getGlobalStanding,
  getGuildTotals,
  getLeaderboard,
  getOrCreateAccount,
  incomeEarners,
  incrementCounters,
  removeInventoryItem,
  requireAccount,
  resetGuild,
  setCooldown,
  setFields,
  transfer,
  updatePet,
  withdraw
});
//# sourceMappingURL=economyRepository.js.map