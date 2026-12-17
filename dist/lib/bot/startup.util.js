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
var startup_util_exports = {};
__export(startup_util_exports, {
  BootReport: () => BootReport,
  MINIMUM_NODE: () => MINIMUM_NODE,
  StartupStopped: () => StartupStopped,
  describeDatabase: () => describeDatabase,
  featuresLine: () => featuresLine,
  nodeTooOld: () => nodeTooOld
});
module.exports = __toCommonJS(startup_util_exports);
var import_terminal = require("../../core/terminal.js");
const toStdout = (line) => process.stdout.write(`${line}
`);
class StartupStopped extends Error {
  constructor() {
    super("Start-up stopped because the bot is shutting down.");
    this.name = "StartupStopped";
  }
}
class BootReport {
  #write;
  #paint;
  #stopped = () => false;
  constructor(write = toStdout, paint = (0, import_terminal.painter)()) {
    this.#write = write;
    this.#paint = paint;
  }
  /** Once this answers true no line is printed, and the step running then ends start-up with `StartupStopped`. */
  stopWhen(stopped) {
    this.#stopped = stopped;
    return this;
  }
  header(facts) {
    const paint = this.#paint;
    this.#write("");
    this.#write(
      `  ${paint.pink(paint.bold("\u25C6"))} ${paint.bold(facts.name)} ${paint.dim(`v${facts.version}`)}  ${paint.dim("starting in")} ${modeLabel(facts.mode, paint)} ${paint.dim("mode")}`
    );
    this.#write(`    ${paint.dim(`Node ${facts.node} \xB7 ${facts.platform}`)}`);
    this.#write("");
  }
  note(state, label, detail, ms) {
    if (this.#stopped()) return;
    this.#write((0, import_terminal.stepLine)(state, label, detail, ms, this.#paint));
  }
  /** Runs one step and reports it; a failure is marked on its own line and then thrown on for the caller to explain. */
  async step(label, work, describe) {
    const started = performance.now();
    let result;
    try {
      result = await work();
    } catch (error) {
      if (this.#stopped()) throw new StartupStopped();
      this.note("failed", label, this.#paint.red("could not finish"), performance.now() - started);
      throw error;
    }
    if (this.#stopped()) throw new StartupStopped();
    this.note("done", label, describe(result), performance.now() - started);
    return result;
  }
}
function modeLabel(mode, paint) {
  return mode === "production" ? paint.green(paint.bold(mode)) : paint.yellow(paint.bold(mode));
}
function describeDatabase(uri) {
  const match = /^mongodb(?:\+srv)?:\/\/(?:[^@/]*@)?([^/?]+)(?:\/([^?]*))?/.exec(uri);
  if (match === null) return "connected";
  const [, hosts = "", database = ""] = match;
  const host = hosts.split(",")[0] ?? hosts;
  return database === "" ? host : `${host} \xB7 ${database}`;
}
const MINIMUM_NODE = "24.11.0";
function nodeTooOld(version, minimum = MINIMUM_NODE) {
  const parts = (text) => text.replace(/^v/, "").split(".").map(Number);
  const [have, need] = [parts(version), parts(minimum)];
  for (let index = 0; index < need.length; index += 1) {
    const difference = (have[index] ?? 0) - (need[index] ?? 0);
    if (difference !== 0) return difference < 0;
  }
  return false;
}
const FEATURES_WIDTH = 52;
function featuresLine(off) {
  const shown = [];
  for (const name of off) {
    const left = off.length - shown.length - 1;
    const tail = left > 0 ? ` and ${String(left)} more` : "";
    if ([...shown, name].join(", ").length + tail.length > FEATURES_WIDTH && shown.length > 0) break;
    shown.push(name);
  }
  const rest = off.length - shown.length;
  return `switched off: ${shown.join(", ")}${rest > 0 ? ` and ${String(rest)} more` : ""}`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BootReport,
  MINIMUM_NODE,
  StartupStopped,
  describeDatabase,
  featuresLine,
  nodeTooOld
});
//# sourceMappingURL=startup.util.js.map