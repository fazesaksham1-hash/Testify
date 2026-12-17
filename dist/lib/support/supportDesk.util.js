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
var supportDesk_util_exports = {};
__export(supportDesk_util_exports, {
  HourlyBudget: () => HourlyBudget,
  SupportDesk: () => SupportDesk,
  countAnswer: () => countAnswer,
  resetSupportDesk: () => resetSupportDesk,
  supportContext: () => supportContext,
  supportDesk: () => supportDesk
});
module.exports = __toCommonJS(supportDesk_util_exports);
var import_instance = require("../../config/instance.js");
var import_brand = require("../../core/brand.js");
var import_errors = require("../../core/errors.js");
var import_shardlens = require("../bot/shardlens.util.js");
var import_supportArticles = require("./supportArticles.util.js");
var import_supportGuard = require("./supportGuard.util.js");
var import_supportModel = require("./supportModel.util.js");
var import_shared = require("@testify/shared");
const MODEL_CALLS_PER_HOUR = 120;
const CACHE_MS = 10 * 6e4;
const CACHE_SIZE = 500;
const SUGGESTIONS = 10;
class HourlyBudget {
  constructor(limit, windowMs = 36e5) {
    this.limit = limit;
    this.windowMs = windowMs;
  }
  limit;
  windowMs;
  #windowStart = 0;
  #used = 0;
  take(now) {
    if (now - this.#windowStart >= this.windowMs) {
      this.#windowStart = now;
      this.#used = 0;
    }
    if (this.#used >= this.limit) return false;
    this.#used += 1;
    return true;
  }
}
class SupportDesk {
  #entries;
  #search;
  #picker;
  #secrets;
  #logger;
  #budget;
  #now;
  /** Keyed by the question, holding only which article was chosen and how; nothing here names who asked. */
  #cache = /* @__PURE__ */ new Map();
  constructor(options) {
    this.#entries = new Map(options.entries.map((entry) => [entry.id, entry]));
    this.#search = new import_shared.SupportSearch(options.entries, { ignore: options.ignore ?? [] });
    this.#picker = options.picker;
    this.#secrets = options.secrets;
    this.#logger = options.logger;
    this.#budget = new HourlyBudget(options.modelCallsPerHour ?? MODEL_CALLS_PER_HOUR);
    this.#now = options.now ?? Date.now;
  }
  /** The reply, and whether the model or search chose it. */
  async answer(question, context) {
    const hits = this.#search.search(question);
    const { chosen, by } = await this.#choose(question, hits);
    return {
      reply: {
        answer: chosen === null ? null : this.#render(chosen, context),
        related: this.#related(chosen, hits, context)
      },
      by
    };
  }
  article(id, context) {
    const entry = this.#entries.get(id);
    return entry === void 0 ? null : this.#render(entry, context);
  }
  /** Opening an article offers the ones it links to first, then whatever its own title finds. */
  relatedTo(id, context) {
    const entry = this.#entries.get(id);
    return entry === void 0 ? [] : this.#related(entry, this.#search.search(entry.title), context);
  }
  /** What to offer while somebody is still typing; with nothing typed yet, the articles most people start from. */
  suggest(partial, context, limit = SUGGESTIONS) {
    const entries = partial.trim() === "" ? [...this.#entries.values()].filter((entry) => entry.featured) : this.#search.search(partial, { partial: true }).filter(import_shared.isSuggested).map((hit) => hit.entry);
    return entries.flatMap((entry) => this.#link(entry, context)).slice(0, limit);
  }
  /** Everything but the bodies, which is what the dashboard's typeahead searches in the browser. */
  catalogue(context) {
    return [...this.#entries.values()].flatMap((entry) => {
      const [link] = this.#link(entry, context);
      if (link === void 0) return [];
      const keywords = [...entry.keywords];
      const questions = entry.questions.map((question) => (0, import_supportArticles.fillPlaceholders)(question, context));
      if ((0, import_supportGuard.findLeak)([...keywords, ...questions].join("\n"), this.#secrets) !== null) return [];
      return [{ ...link, kind: entry.kind, featured: entry.featured, keywords, questions }];
    });
  }
  async #choose(question, hits) {
    const now = this.#now();
    const key = question.toLowerCase().replace(/\s+/g, " ").trim();
    const cached = this.#cache.get(key);
    if (cached !== void 0 && now - cached.at < CACHE_MS) {
      return { chosen: cached.id === null ? null : this.#entries.get(cached.id) ?? null, by: cached.by };
    }
    let chosen;
    let by = "model";
    if (this.#picker !== null && this.#budget.take(now)) {
      try {
        const pick = await this.#picker.pick(question);
        chosen = pick.kind === "none" ? null : this.#entries.get(pick.id);
      } catch (error) {
        this.#logger.debug(
          { err: (0, import_errors.toError)(error) },
          "[SUPPORT] The model could not pick an article, so search answered."
        );
      }
    }
    if (chosen === void 0) {
      const [top] = hits;
      chosen = (0, import_shared.isConfident)(top) ? top.entry : null;
      by = "search";
    }
    if (this.#cache.size >= CACHE_SIZE) this.#cache.delete(this.#cache.keys().next().value ?? "");
    this.#cache.set(key, { at: now, id: chosen?.id ?? null, by });
    return { chosen, by };
  }
  #related(chosen, hits, context) {
    const linked = (chosen?.links ?? []).flatMap((id) => {
      const entry = this.#entries.get(id);
      return entry === void 0 ? [] : [entry];
    });
    const found = hits.filter((hit) => (0, import_shared.isRelated)(hit)).map((hit) => hit.entry);
    const seen = new Set(chosen === null ? [] : [chosen.id]);
    return [...linked, ...found].filter((entry) => {
      if (seen.has(entry.id)) return false;
      seen.add(entry.id);
      return true;
    }).flatMap((entry) => this.#link(entry, context)).slice(0, import_shared.SUPPORT_LIMITS.related);
  }
  #render(entry, context) {
    const article = {
      id: entry.id,
      title: (0, import_supportArticles.fillPlaceholders)(entry.title, context),
      topic: entry.topic,
      body: (0, import_supportArticles.fillPlaceholders)(entry.body, context)
    };
    const leak = (0, import_supportGuard.findLeak)(`${article.title}
${article.body}`, this.#secrets);
    if (leak === null) return article;
    this.#logger.warn(
      { article: entry.id, rule: leak },
      "[SUPPORT] A help article was withheld because it looked like it held a secret. Edit it."
    );
    return null;
  }
  #link(entry, context) {
    const article = this.#render(entry, context);
    return article === null ? [] : [{ id: article.id, title: article.title, topic: article.topic }];
  }
}
function buildEntries(client, secrets) {
  const off = client.featuresOff;
  const articles = (0, import_supportArticles.loadArticles)().flatMap((result) => {
    if (result.ok) return (0, import_shared.partIsOff)(off, "articles", result.article.entry.id) ? [] : [result.article];
    client.logger.warn(
      { file: result.file, reason: result.reason },
      "[SUPPORT] A help article was skipped. Fix its frontmatter."
    );
    return [];
  });
  const { entries, problems } = (0, import_supportArticles.linkEntries)(articles, (0, import_supportArticles.commandEntries)(client.commands.values()));
  const switchedOff = (target) => target.startsWith("command-") ? (0, import_shared.partIsOff)(off, "commands", target.slice("command-".length)) : (0, import_shared.partIsOff)(off, "articles", target);
  for (const problem of problems.filter((candidate) => !switchedOff(candidate.missing))) {
    client.logger.warn(
      problem,
      "[SUPPORT] A help article links to something that does not exist. Fix its frontmatter."
    );
  }
  return entries.filter((entry) => {
    const leak = (0, import_supportGuard.findLeak)(
      [
        entry.title,
        ...entry.keywords,
        ...entry.questions,
        (0, import_supportArticles.fillPlaceholders)(entry.body, { bot: "", prefix: "", repository: "" })
      ].join("\n"),
      secrets
    );
    if (leak !== null) {
      client.logger.warn(
        { article: entry.id, rule: leak },
        "[SUPPORT] A help article was left out because it looked like it held a secret. Edit it."
      );
    }
    return leak === null;
  });
}
function supportContext(prefix) {
  return { bot: (0, import_brand.botName)(), prefix, repository: (0, import_instance.instanceConfig)().repository };
}
let desk = null;
function supportDesk(client) {
  if (desk !== null) return desk;
  const secrets = (0, import_supportGuard.secretsOf)(client.env);
  const entries = buildEntries(client, secrets);
  const bot = (0, import_brand.botName)();
  const apiKey = client.env.SUPPORT_AI_API_KEY;
  desk = new SupportDesk({
    entries,
    picker: apiKey === void 0 ? null : (0, import_supportModel.createClaudePicker)({ apiKey, model: client.env.SUPPORT_AI_MODEL, entries, bot }),
    secrets,
    logger: client.logger,
    ignore: bot.toLowerCase().split(/[^\p{L}\p{N}]+/u)
  });
  return desk;
}
function countAnswer(client, surface, reply, by, guildId) {
  if (reply.answer === null) (0, import_shardlens.recordEvent)(client, import_shardlens.LENS_EVENTS.supportRefused, { surface, by }, guildId);
  else (0, import_shardlens.recordEvent)(client, import_shardlens.LENS_EVENTS.supportAnswered, { surface, by, article: reply.answer.id }, guildId);
}
function resetSupportDesk() {
  desk = null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  HourlyBudget,
  SupportDesk,
  countAnswer,
  resetSupportDesk,
  supportContext,
  supportDesk
});
//# sourceMappingURL=supportDesk.util.js.map