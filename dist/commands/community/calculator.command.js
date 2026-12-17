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
var calculator_command_exports = {};
__export(calculator_command_exports, {
  CALCULATOR_FUNCTIONS: () => CALCULATOR_FUNCTIONS,
  default: () => calculator_command_default,
  unsupportedPart: () => unsupportedPart
});
module.exports = __toCommonJS(calculator_command_exports);
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
const CALCULATOR_FUNCTIONS = /* @__PURE__ */ new Set([
  "abs",
  "acos",
  "acosh",
  "asin",
  "asinh",
  "atan",
  "atan2",
  "atanh",
  "cbrt",
  "ceil",
  "combinations",
  "cos",
  "cosh",
  "cube",
  "exp",
  "factorial",
  "fix",
  "floor",
  "gcd",
  "hypot",
  "lcm",
  "log",
  "log10",
  "log2",
  "max",
  "mean",
  "median",
  "min",
  "mod",
  "nthRoot",
  "permutations",
  "round",
  "sign",
  "sin",
  "sinh",
  "sqrt",
  "square",
  "tan",
  "tanh"
]);
const isCall = (node) => node.type === "FunctionNode";
const isName = (node) => node.type === "SymbolNode";
function unsupportedPart(node) {
  let found = null;
  node.traverse((child) => {
    if (found !== null) return;
    if (child.type === "AssignmentNode" || child.type === "FunctionAssignmentNode") {
      found = "assignment";
      return;
    }
    if (child.type === "RangeNode") {
      found = "a range";
      return;
    }
    if (isCall(child)) {
      const name = isName(child.fn) ? child.fn.name : "";
      if (!CALCULATOR_FUNCTIONS.has(name)) found = name === "" ? "that function" : name;
    }
  });
  return found;
}
const COUNTING_LIMIT = 1e5;
function counted(count) {
  return (...args) => {
    if (!args.every((arg) => typeof arg === "number" && Math.abs(arg) <= COUNTING_LIMIT)) {
      throw new import_errors.UserFacingError(
        `I work out combinations and permutations of numbers up to ${(0, import_format.formatNumber)(COUNTING_LIMIT)}.`
      );
    }
    return count(...args);
  };
}
var calculator_command_default = (0, import_command.defineCommand)({
  name: "calculate",
  description: "Evaluates a mathematical expression.",
  category: "community",
  private: true,
  options: [{ name: "expression", description: "The expression to evaluate.", type: "string", required: true }],
  async run(interaction) {
    const expression = interaction.options.getString("expression", true).trim();
    if (expression.length > 200) throw new import_errors.UserFacingError("That expression is too long.");
    const { combinations, evaluate, format, parse, permutations } = await import("mathjs");
    let tree;
    try {
      tree = parse(expression);
    } catch {
      throw new import_errors.UserFacingError("I could not work that out. Check the syntax and try again.");
    }
    const unsupported = unsupportedPart(tree);
    if (unsupported !== null) {
      throw new import_errors.UserFacingError(`I will not evaluate \`${(0, import_format.truncate)(unsupported, 40)}\` \u2014 this is a calculator.`);
    }
    let result;
    try {
      result = evaluate(expression, { combinations: counted(combinations), permutations: counted(permutations) });
    } catch (error) {
      if (error instanceof import_errors.UserFacingError) throw error;
      throw new import_errors.UserFacingError("I could not work that out. Check the syntax and try again.");
    }
    if (typeof result === "function" || result === void 0) {
      throw new import_errors.UserFacingError("That expression did not produce a value.");
    }
    const rendered = format(result, { precision: 14 });
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "community",
          title: "Calculator",
          fields: [
            { name: "Expression", value: `\`\`\`
${(0, import_format.truncate)(expression, 500)}
\`\`\`` },
            { name: "Result", value: `\`\`\`
${(0, import_format.truncate)(rendered, 500)}
\`\`\`` }
          ]
        })
      ]
    });
  }
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CALCULATOR_FUNCTIONS,
  unsupportedPart
});
//# sourceMappingURL=calculator.command.js.map