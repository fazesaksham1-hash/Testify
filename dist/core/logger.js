"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var logger_exports = {};
__export(logger_exports, {
  createLogger: () => createLogger
});
module.exports = __toCommonJS(logger_exports);
var import_pino = __toESM(require("pino"));
var import_logRing = require("./logRing.js");
var import_terminal = require("./terminal.js");
const LEVELS = { 10: "trace", 20: "debug", 30: "info", 40: "warn", 50: "error", 60: "fatal" };
function splitLogArgs(args) {
  const [first, second] = args;
  if (typeof first === "object" && first !== null) {
    return { context: first, message: typeof second === "string" ? second : "" };
  }
  return { context: {}, message: typeof first === "string" ? first : "" };
}
function createLogger(level, pretty = process.stdout.isTTY === true || (0, import_terminal.colourEnabled)(), ring = import_logRing.logRing) {
  const options = {
    level,
    hooks: {
      logMethod(args, method, methodLevel) {
        ring.push({ at: Date.now(), level: LEVELS[methodLevel] ?? "info", ...splitLogArgs([...args]) });
        return method.apply(this, args);
      }
    }
  };
  if (!pretty) return (0, import_pino.default)(options);
  return (0, import_pino.default)({
    ...options,
    transport: {
      target: "pino-pretty",
      options: { colorize: (0, import_terminal.colourEnabled)(), translateTime: "HH:MM:ss", ignore: "pid,hostname" }
    }
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createLogger
});
//# sourceMappingURL=logger.js.map