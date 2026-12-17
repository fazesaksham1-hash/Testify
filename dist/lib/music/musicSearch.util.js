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
var musicSearch_util_exports = {};
__export(musicSearch_util_exports, {
  INTERACTION_WINDOW_MS: () => INTERACTION_WINDOW_MS,
  Keystrokes: () => Keystrokes,
  MAX_CHOICES: () => MAX_CHOICES,
  RESPONSE_MARGIN_MS: () => RESPONSE_MARGIN_MS,
  SearchCache: () => SearchCache,
  Suggester: () => Suggester,
  choiceFor: () => choiceFor,
  choicesFor: () => choicesFor,
  interactionAge: () => interactionAge,
  interleave: () => interleave,
  literalChoice: () => literalChoice,
  searchBudget: () => searchBudget,
  shouldSearch: () => shouldSearch,
  stillOpen: () => stillOpen,
  within: () => within
});
module.exports = __toCommonJS(musicSearch_util_exports);
var import_format = require("../format/format.util.js");
var import_music = require("./music.constants.js");
const MIN_SEARCH_LENGTH = 3;
const MAX_CHOICES = 25;
const CACHE_TTL_MS = 3e5;
const CACHE_MAX_ENTRIES = 200;
function choiceFor(track, labelled = false) {
  if (track.url.length > import_music.CHOICE_MAX) return null;
  const length = track.durationMs === null ? "live" : (0, import_format.formatClock)(track.durationMs);
  const author = track.author === null ? "" : ` \xB7 ${track.author}`;
  const tag = labelled ? import_music.MUSIC_SOURCE_NAMES[track.source] : void 0;
  const name = (0, import_format.truncate)(`${tag === void 0 ? "" : `${tag} \xB7 `}${track.title}${author} (${length})`, import_music.CHOICE_MAX);
  return { name, value: track.url };
}
function choicesFor(tracks, options = {}) {
  return tracks.map((track) => choiceFor(track, options.labelled === true)).filter((choice) => choice !== null).slice(0, MAX_CHOICES);
}
function interleave(lists) {
  const longest = Math.max(0, ...lists.map((list) => list.length));
  return Array.from({ length: longest }, (_, index) => lists.flatMap((list) => list.slice(index, index + 1))).flat();
}
function literalChoice(query) {
  return { name: (0, import_format.truncate)(`Search for \u201C${query}\u201D`, import_music.CHOICE_MAX), value: (0, import_format.truncate)(query, import_music.CHOICE_MAX) };
}
function shouldSearch(query) {
  return query.trim().length >= MIN_SEARCH_LENGTH;
}
class SearchCache {
  #entries = /* @__PURE__ */ new Map();
  #ttlMs;
  #max;
  constructor(ttlMs = CACHE_TTL_MS, max = CACHE_MAX_ENTRIES) {
    this.#ttlMs = ttlMs;
    this.#max = max;
  }
  get size() {
    return this.#entries.size;
  }
  static key(query) {
    return query.trim().toLowerCase();
  }
  get(query, now = Date.now()) {
    const key = SearchCache.key(query);
    const entry = this.#entries.get(key);
    if (entry === void 0) return null;
    if (now - entry.at > this.#ttlMs) {
      this.#entries.delete(key);
      return null;
    }
    this.#entries.delete(key);
    this.#entries.set(key, entry);
    return entry.choices;
  }
  /** The results for the longest earlier text this one extends, so a slow search still shows songs while typing. */
  nearest(query, now = Date.now()) {
    const key = SearchCache.key(query);
    let best = null;
    for (const [cached, entry] of this.#entries) {
      if (now - entry.at > this.#ttlMs || entry.choices.length === 0) continue;
      if (cached.length < MIN_SEARCH_LENGTH || !key.startsWith(cached) || cached === key) continue;
      if (best === null || cached.length > best.key.length) best = { key: cached, entry };
    }
    return best?.entry.choices ?? null;
  }
  set(query, choices, now = Date.now()) {
    const key = SearchCache.key(query);
    this.#entries.delete(key);
    this.#entries.set(key, { choices, at: now });
    while (this.#entries.size > this.#max) {
      const oldest = this.#entries.keys().next();
      if (oldest.done === true) break;
      this.#entries.delete(oldest.value);
    }
  }
  clear() {
    this.#entries.clear();
  }
}
const INTERACTION_WINDOW_MS = 3e3;
const RESPONSE_MARGIN_MS = 800;
const SEARCH_BUDGET_MS = INTERACTION_WINDOW_MS - RESPONSE_MARGIN_MS;
function interactionAge(createdTimestamp, receivedAt, now = Date.now()) {
  const sinceReceipt = Math.max(0, now - receivedAt);
  const sinceCreated = now - createdTimestamp;
  const plausible = sinceCreated >= 0 && sinceCreated - sinceReceipt < INTERACTION_WINDOW_MS;
  return plausible ? Math.max(sinceReceipt, sinceCreated) : sinceReceipt;
}
function searchBudget(age) {
  return Math.max(0, INTERACTION_WINDOW_MS - age - RESPONSE_MARGIN_MS);
}
function stillOpen(age) {
  return age < INTERACTION_WINDOW_MS;
}
class Keystrokes {
  #latest = /* @__PURE__ */ new Map();
  /** How many people are mid-keystroke, which is what proves an answered keystroke is forgotten. */
  get size() {
    return this.#latest.size;
  }
  begin(typist, interactionId) {
    this.#latest.set(typist, interactionId);
  }
  isLatest(typist, interactionId) {
    return this.#latest.get(typist) === interactionId;
  }
  end(typist, interactionId) {
    if (this.isLatest(typist, interactionId)) this.#latest.delete(typist);
  }
}
async function within(work, ms) {
  let timer;
  const deadline = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  try {
    return await Promise.race([work, deadline]);
  } finally {
    clearTimeout(timer);
  }
}
class Suggester {
  #cache;
  #running = /* @__PURE__ */ new Map();
  #budgetMs;
  constructor(budgetMs = SEARCH_BUDGET_MS, cache = new SearchCache()) {
    this.#budgetMs = budgetMs;
    this.#cache = cache;
  }
  /** How many searches are still running, which is what proves a burst of keystrokes is one process. */
  get pending() {
    return this.#running.size;
  }
  async suggest(query, search, budgetMs = this.#budgetMs) {
    const cached = this.#cache.get(query);
    if (cached !== null) return cached.length === 0 ? [literalChoice(query)] : cached.slice(0, MAX_CHOICES);
    const key = SearchCache.key(query);
    const finished = await within(this.#running.get(key) ?? this.#start(key, query, search), budgetMs);
    if (finished !== null && finished.length > 0) return finished.slice(0, MAX_CHOICES);
    return [literalChoice(query), ...this.#cache.nearest(query) ?? []].slice(0, MAX_CHOICES);
  }
  #start(key, query, search) {
    const running = search().then((choices) => {
      this.#cache.set(query, choices);
      return choices;
    }).catch(() => []).finally(() => this.#running.delete(key));
    this.#running.set(key, running);
    return running;
  }
  clear() {
    this.#cache.clear();
    this.#running.clear();
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  INTERACTION_WINDOW_MS,
  Keystrokes,
  MAX_CHOICES,
  RESPONSE_MARGIN_MS,
  SearchCache,
  Suggester,
  choiceFor,
  choicesFor,
  interactionAge,
  interleave,
  literalChoice,
  searchBudget,
  shouldSearch,
  stillOpen,
  within
});
//# sourceMappingURL=musicSearch.util.js.map