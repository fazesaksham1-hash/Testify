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
var birthdays_util_exports = {};
__export(birthdays_util_exports, {
  birthdaysOn: () => birthdaysOn,
  dayMonth: () => dayMonth,
  daysUntil: () => daysUntil
});
module.exports = __toCommonJS(birthdays_util_exports);
var import_constants = require("../../config/constants.js");
var import_shared = require("@testify/shared");
function isLeapYear(year) {
  return year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
}
function birthdaysOn(now) {
  const day = now.getUTCDate();
  const month = now.getUTCMonth() + 1;
  const dates = [{ day, month }];
  if (month === 2 && day === 28 && !isLeapYear(now.getUTCFullYear())) dates.push({ day: 29, month: 2 });
  return dates;
}
function dayMonth(day, month) {
  return `${String(day)} ${import_shared.MONTHS[month - 1] ?? ""}`;
}
function daysUntil(day, month, now) {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  for (const year of [now.getUTCFullYear(), now.getUTCFullYear() + 1]) {
    const leapDay = month === 2 && day === 29 && !isLeapYear(year);
    const at = Date.UTC(year, month - 1, leapDay ? 28 : day);
    if (at >= today) return Math.round((at - today) / import_constants.DAY_MS);
  }
  return 366;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  birthdaysOn,
  dayMonth,
  daysUntil
});
//# sourceMappingURL=birthdays.util.js.map