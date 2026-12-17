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
var static_exports = {};
__export(static_exports, {
  dashboardBuilt: () => dashboardBuilt,
  dashboardRoot: () => dashboardRoot,
  resolveAsset: () => resolveAsset,
  serveDashboard: () => serveDashboard,
  sitemapOf: () => sitemapOf
});
module.exports = __toCommonJS(static_exports);
var import_node_fs = require("node:fs");
var import_promises = require("node:fs/promises");
var import_node_path = require("node:path");
var import_session = require("./middleware/session.js");
var import_instance = require("../config/instance.js");
var import_site = require("../lib/site/index.js");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".woff2": "font/woff2"
};
function dashboardRoot() {
  return (0, import_node_path.resolve)(__dirname, "..", "..", "dashboard", "dist");
}
function dashboardBuilt(root = dashboardRoot()) {
  return (0, import_node_fs.existsSync)((0, import_node_path.join)(root, "index.html"));
}
function builtFiles(root) {
  return new Set(
    (0, import_node_fs.readdirSync)(root, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => (0, import_node_path.relative)(root, (0, import_node_path.join)(entry.parentPath, entry.name)).split(import_node_path.sep).join("/"))
  );
}
function resolveAsset(root, pathname, files = builtFiles(root)) {
  const decoded = safeDecode(pathname);
  if (decoded === null) return null;
  const wanted = import_node_path.posix.normalize(decoded).replace(/^\/+/, "");
  return files.has(wanted) && (0, import_node_path.extname)(wanted) !== "" ? (0, import_node_path.join)(root, ...wanted.split("/")) : null;
}
function safeDecode(pathname) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return null;
  }
}
function isOwnerChunk(root, asset) {
  return (0, import_node_path.relative)(root, (0, import_node_path.dirname)(asset)) === "assets" && /^OwnerPage-[\w-]+\.(?:js|css)$/.test((0, import_node_path.basename)(asset));
}
async function previewed(index, path, preview, page) {
  if (preview === void 0) return index;
  try {
    const card = await preview(path);
    if (page === void 0) return (0, import_site.withPreview)(index, card);
    const titled = (0, import_site.withTitle)(
      (0, import_site.withPreview)(index, { ...card, description: page.description ?? card.description }),
      page.title.replaceAll("{bot}", card.name)
    );
    return path === "/" ? (0, import_site.withStructuredData)(titled, card, (0, import_instance.instanceConfig)().repository) : titled;
  } catch {
    return index;
  }
}
function readPrerendered(root) {
  try {
    const pages = JSON.parse((0, import_node_fs.readFileSync)((0, import_node_path.join)(root, "prerender", "pages.json"), "utf8"));
    return new Map(
      Object.entries(pages).filter((entry) => {
        const page = entry[1];
        return typeof page?.title === "string" && typeof page.html === "string";
      })
    );
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function sitemapOf(publicUrl, paths) {
  const base = publicUrl.replace(/\/+$/, "");
  const entries = [...paths].map((path) => `	<url><loc>${base}${path === "/" ? "/" : path}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`;
}
function missing(context) {
  context.header("Cache-Control", "private, no-store");
  context.header("Vary", "Cookie");
  return context.notFound();
}
function serveDashboard(app, root = dashboardRoot(), preview, publicUrl = null) {
  if (!dashboardBuilt(root)) return;
  const index = (0, import_node_fs.readFileSync)((0, import_node_path.join)(root, "index.html"), "utf8");
  const files = builtFiles(root);
  const pages = readPrerendered(root);
  app.get("*", async (context) => {
    if (context.req.path.startsWith("/api/")) return context.notFound();
    if (context.req.path === "/sitemap.xml") {
      if (publicUrl === null || pages.size === 0) return missing(context);
      context.header("Content-Type", TYPES[".xml"] ?? "application/xml");
      context.header("Cache-Control", "public, max-age=86400");
      return context.body(sitemapOf(publicUrl, pages.keys()));
    }
    const asset = resolveAsset(root, context.req.path, files);
    if (asset !== null && (0, import_node_path.relative)(root, asset).split(import_node_path.sep)[0] === "prerender") return missing(context);
    if (asset !== null && context.req.path === "/robots.txt" && publicUrl !== null && pages.size > 0) {
      context.header("Content-Type", TYPES[".txt"] ?? "text/plain");
      context.header("Cache-Control", "public, max-age=86400");
      const rules = await (0, import_promises.readFile)(asset, "utf8");
      return context.body(`${rules.trimEnd()}

Sitemap: ${publicUrl.replace(/\/+$/, "")}/sitemap.xml
`);
    }
    if (asset !== null && (0, import_node_path.extname)(asset) === ".map") return missing(context);
    if (asset !== null && isOwnerChunk(root, asset)) {
      if (!await (0, import_session.signedInOwner)(context)) return missing(context);
      context.header("Cache-Control", "private, no-store");
      context.header("Vary", "Cookie");
      context.header("Content-Type", TYPES[(0, import_node_path.extname)(asset)] ?? "application/octet-stream");
      return context.body(new Uint8Array(await (0, import_promises.readFile)(asset)));
    }
    if (asset !== null) {
      context.header(
        "Cache-Control",
        context.req.path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "public, max-age=86400"
      );
      context.header("Content-Type", TYPES[(0, import_node_path.extname)(asset)] ?? "application/octet-stream");
      return context.body(new Uint8Array(await (0, import_promises.readFile)(asset)));
    }
    if ((0, import_node_path.extname)(context.req.path) !== "" && !context.req.path.startsWith("/source-code/")) return missing(context);
    context.header("Cache-Control", "no-cache");
    const path = context.req.path.length > 1 ? context.req.path.replace(/\/+$/, "") : context.req.path;
    const page = pages.get(path);
    const html = await previewed(index, path, preview, page);
    if (page === void 0) return context.html(html);
    const canonical = publicUrl === null ? html : (0, import_site.withCanonical)(html, `${publicUrl.replace(/\/+$/, "")}${path}`);
    return context.html((0, import_site.withContent)(canonical, page.html));
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  dashboardBuilt,
  dashboardRoot,
  resolveAsset,
  serveDashboard,
  sitemapOf
});
//# sourceMappingURL=static.js.map