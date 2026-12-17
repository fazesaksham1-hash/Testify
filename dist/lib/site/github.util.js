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
var github_util_exports = {};
__export(github_util_exports, {
  GitHubReader: () => GitHubReader,
  SiteProblem: () => SiteProblem,
  releaseTags: () => releaseTags,
  trafficDays: () => trafficDays
});
module.exports = __toCommonJS(github_util_exports);
var import_node_path = require("node:path");
var import_zod = require("zod");
var import_constants = require("../../config/constants.js");
var import_errors = require("../../core/errors.js");
var import_githubTrafficRepository = require("../../database/repositories/githubTrafficRepository.js");
var import_http = require("../infra/http.util.js");
var import_timedCache = require("../infra/timedCache.util.js");
var import_shared = require("@testify/shared");
const SERVICE = "GitHub";
const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";
class SiteProblem extends Error {
  constructor(reason) {
    super(reason);
    this.reason = reason;
    this.name = "SiteProblem";
  }
  reason;
}
const repositorySchema = import_zod.z.object({
  html_url: import_zod.z.string(),
  full_name: import_zod.z.string(),
  description: import_zod.z.string().nullable(),
  private: import_zod.z.boolean(),
  stargazers_count: import_zod.z.number(),
  forks_count: import_zod.z.number(),
  // `watchers_count` is the star count under an old name; subscribers are the people watching.
  subscribers_count: import_zod.z.number(),
  open_issues_count: import_zod.z.number(),
  license: import_zod.z.object({ name: import_zod.z.string(), spdx_id: import_zod.z.string().nullable() }).nullable(),
  default_branch: import_zod.z.string(),
  pushed_at: import_zod.z.string().nullable()
});
const releaseSchema = import_zod.z.object({
  tag_name: import_zod.z.string(),
  name: import_zod.z.string().nullable(),
  html_url: import_zod.z.string(),
  published_at: import_zod.z.string().nullable()
});
const refSchema = import_zod.z.object({ object: import_zod.z.object({ sha: import_zod.z.string(), type: import_zod.z.string() }) });
const tagSchema = import_zod.z.object({ object: import_zod.z.object({ sha: import_zod.z.string() }) });
const treeSchema = import_zod.z.object({
  tree: import_zod.z.array(import_zod.z.object({ path: import_zod.z.string(), type: import_zod.z.string(), size: import_zod.z.number().optional() })),
  truncated: import_zod.z.boolean()
});
const countSchema = import_zod.z.object({ timestamp: import_zod.z.string(), count: import_zod.z.number(), uniques: import_zod.z.number() });
const viewsSchema = import_zod.z.object({ views: import_zod.z.array(countSchema) });
const clonesSchema = import_zod.z.object({ clones: import_zod.z.array(countSchema) });
const referrersSchema = import_zod.z.array(import_zod.z.object({ referrer: import_zod.z.string(), count: import_zod.z.number(), uniques: import_zod.z.number() }));
const pagesSchema = import_zod.z.array(import_zod.z.object({ path: import_zod.z.string(), title: import_zod.z.string(), count: import_zod.z.number(), uniques: import_zod.z.number() }));
const BINARY = /* @__PURE__ */ new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".mp3",
  ".ogg",
  ".zip",
  ".gz",
  ".pdf"
]);
function releaseTags(version) {
  return [`release/v${version}`, `v${version}`, version];
}
function trafficDays(views, clones) {
  const days = /* @__PURE__ */ new Map();
  const day = (timestamp) => {
    const date = timestamp.slice(0, 10);
    const found = days.get(date) ?? { date, views: 0, uniqueViews: 0, clones: 0, uniqueClones: 0 };
    days.set(date, found);
    return found;
  };
  for (const entry of views) Object.assign(day(entry.timestamp), { views: entry.count, uniqueViews: entry.uniques });
  for (const entry of clones) Object.assign(day(entry.timestamp), { clones: entry.count, uniqueClones: entry.uniques });
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}
function daysBefore(now, days) {
  return new Date(now - days * import_constants.DAY_MS).toISOString().slice(0, 10);
}
class GitHubReader {
  #coordinates;
  #options;
  #answers;
  #files;
  /** When each file was fetched afresh in the last hour. */
  #fetched = [];
  #pausedUntil = 0;
  constructor(options) {
    this.#options = options;
    this.#coordinates = (0, import_shared.repositoryCoordinates)(options.repository);
    const ttl = import_shared.SITE_LIMITS.cacheMinutes * import_constants.MINUTE_MS;
    this.#answers = new import_timedCache.TimedCache(ttl, Number.POSITIVE_INFINITY, options.now);
    this.#files = new import_timedCache.TimedCache(ttl, import_shared.SITE_LIMITS.filesCached, options.now);
  }
  get signedIn() {
    return this.#options.token !== void 0;
  }
  standing() {
    return this.#cached("standing", async () => {
      const [repo, release, source] = await Promise.all([
        this.#repo(),
        this.#api("/releases/latest", releaseSchema).catch(nullOnNotFound),
        this.#source()
      ]);
      return {
        url: repo.html_url,
        fullName: repo.full_name,
        description: repo.description,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        watchers: repo.subscribers_count,
        openIssues: repo.open_issues_count,
        license: repo.license === null ? null : { name: repo.license.name, custom: repo.license.spdx_id === "NOASSERTION" },
        defaultBranch: repo.default_branch,
        pushedAt: repo.pushed_at,
        latestRelease: release === null ? null : {
          tag: release.tag_name,
          name: release.name ?? release.tag_name,
          url: release.html_url,
          publishedAt: release.published_at
        },
        ref: source.ref
      };
    });
  }
  tree() {
    return this.#cached("tree", async () => {
      const source = await this.#readable();
      const tree = await this.#api(`/git/trees/${source.commit}`, treeSchema, { recursive: 1 });
      return {
        ref: source.ref,
        truncated: tree.truncated,
        entries: tree.tree.filter((entry) => entry.type === "blob" || entry.type === "tree").map((entry) => ({
          path: entry.path,
          type: entry.type === "blob" ? "file" : "folder",
          size: entry.type === "blob" ? entry.size ?? 0 : null
        }))
      };
    });
  }
  /** Only a file the tree lists can be asked for, so no request names a path GitHub was not already showing. */
  async file(path) {
    const [tree, source] = await Promise.all([this.tree(), this.#readable()]);
    const entry = tree.entries.find((candidate) => candidate.path === path && candidate.type === "file");
    if (entry === void 0) throw new SiteProblem("unknown_file");
    const size = entry.size ?? 0;
    const shown = { path, ref: source.ref, size, githubUrl: (0, import_shared.githubFileUrl)(this.#options.repository, source.ref, path) };
    if (size > import_shared.SITE_LIMITS.maxFileBytes) return { ...shown, text: null, withheld: "too_large" };
    if (BINARY.has((0, import_node_path.extname)(path).toLowerCase())) return { ...shown, text: null, withheld: "binary" };
    const key = `${source.commit}:${path}`;
    if (!this.#files.has(key) && !this.#takeFreshFile()) throw new SiteProblem("busy");
    return this.#files.get(key, async () => {
      const { owner, repo } = this.#repository();
      const encoded = path.split("/").map(encodeURIComponent).join("/");
      const response = await this.#asked(
        () => (0, import_http.fetchRaw)(SERVICE, `${RAW}/${owner}/${repo}/${source.commit}/${encoded}`, {
          headers: { "user-agent": `${owner}/${repo}` }
        })
      );
      const text = await response.text().catch((error) => {
        throw new import_errors.ServiceError(SERVICE, error);
      });
      return text.includes("\0") ? { ...shown, text: null, withheld: "binary" } : { ...shown, text, withheld: null };
    });
  }
  traffic() {
    if (this.#options.token === void 0) return Promise.resolve({ available: false, reason: "no_token" });
    return this.#cached("traffic", async () => {
      try {
        const [views, clones, referrers, pages] = await Promise.all([
          this.#api("/traffic/views", viewsSchema, void 0, false),
          this.#api("/traffic/clones", clonesSchema, void 0, false),
          this.#api("/traffic/popular/referrers", referrersSchema, void 0, false),
          this.#api("/traffic/popular/paths", pagesSchema, void 0, false)
        ]);
        return {
          available: true,
          days: await this.#history(trafficDays(views.views, clones.clones)),
          referrers: referrers.map((entry) => ({ name: entry.referrer, count: entry.count, uniques: entry.uniques })),
          pages: pages.map((entry) => ({
            name: entry.title,
            path: entry.path,
            count: entry.count,
            uniques: entry.uniques
          }))
        };
      } catch (error) {
        if (error instanceof import_errors.ServiceError && (error.status === 401 || error.status === 403)) {
          return { available: false, reason: "refused" };
        }
        throw error;
      }
    });
  }
  /** Every day kept here, with GitHub's own answer for the days it still holds written over them first. */
  async #history(fresh) {
    const now = (this.#options.now ?? Date.now)();
    try {
      await (0, import_githubTrafficRepository.keepTrafficDays)(fresh, now);
      return await (0, import_githubTrafficRepository.readTrafficDays)(daysBefore(now, import_shared.SITE_LIMITS.trafficDaysShown));
    } catch (error) {
      this.#options.logger.warn(
        { err: (0, import_errors.toError)(error) },
        "[SITE] Could not keep the repository's traffic. Showing GitHub's last 14 days instead."
      );
      return fresh;
    }
  }
  #repo() {
    return this.#cached("repo", () => this.#api("", repositorySchema));
  }
  /** The tag of the running release when GitHub has one, so the code shown is the code running; else the default branch. */
  #source() {
    return this.#cached("source", async () => {
      for (const tag of releaseTags(this.#options.version)) {
        const commit2 = await this.#commitOf(`tags/${tag}`);
        if (commit2 !== null) return { ref: tag, commit: commit2 };
      }
      const { default_branch: branch } = await this.#repo();
      const commit = await this.#commitOf(`heads/${branch}`);
      if (commit === null) throw new SiteProblem("no_repository");
      return { ref: branch, commit };
    });
  }
  async #commitOf(ref) {
    const found = await this.#api(`/git/ref/${ref.split("/").map(encodeURIComponent).join("/")}`, refSchema).catch(
      nullOnNotFound
    );
    if (found === null) return null;
    if (found.object.type === "commit") return found.object.sha;
    const tag = await this.#api(`/git/tags/${found.object.sha}`, tagSchema);
    return tag.object.sha;
  }
  /** The source browser stops at a private repository, which a host's token could otherwise read out to anybody. */
  async #readable() {
    if ((await this.#repo()).private) throw new SiteProblem("private_repository");
    return this.#source();
  }
  #cached(key, load) {
    return this.#answers.get(key, load);
  }
  #repository() {
    if (this.#coordinates === null) throw new SiteProblem("no_repository");
    return this.#coordinates;
  }
  #now() {
    return (this.#options.now ?? Date.now)();
  }
  #takeFreshFile() {
    const now = this.#now();
    while (this.#fetched.length > 0 && (this.#fetched[0] ?? now) <= now - import_constants.HOUR_MS) this.#fetched.shift();
    if (this.#fetched.length >= import_shared.SITE_LIMITS.freshFilesPerHour) return false;
    this.#fetched.push(now);
    return true;
  }
  /** GitHub is not asked while it is limiting the bot, and a limit it answers with starts that pause. */
  async #asked(request, limitsPause = true) {
    if (this.#now() < this.#pausedUntil) throw new import_errors.ServiceError(SERVICE, new Error("Paused after a limit"), 429);
    try {
      return await request();
    } catch (error) {
      const limited = error instanceof import_errors.ServiceError && (error.status === 429 || limitsPause && error.status === 403);
      if (limited) this.#pausedUntil = this.#now() + import_shared.SITE_LIMITS.pauseMinutes * import_constants.MINUTE_MS;
      throw error;
    }
  }
  #api(path, schema, query, limitsPause = true) {
    const { owner, repo } = this.#repository();
    const token = this.#options.token;
    return this.#asked(
      () => (0, import_http.fetchJson)(SERVICE, `${API}/repos/${owner}/${repo}${path}`, schema, {
        headers: {
          accept: "application/vnd.github+json",
          "x-github-api-version": "2022-11-28",
          // GitHub refuses a request that does not say who is asking.
          "user-agent": `${owner}/${repo}`,
          ...token === void 0 ? {} : { authorization: `Bearer ${token}` }
        },
        ...query === void 0 ? {} : { query }
      }),
      limitsPause
    );
  }
}
function nullOnNotFound(error) {
  if (error instanceof import_errors.ServiceError && error.status === 404) return null;
  throw error;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GitHubReader,
  SiteProblem,
  releaseTags,
  trafficDays
});
//# sourceMappingURL=github.util.js.map