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
var linkPreview_util_exports = {};
__export(linkPreview_util_exports, {
  PREVIEW_WAIT_MS: () => PREVIEW_WAIT_MS,
  escapeHtml: () => escapeHtml,
  previewTags: () => previewTags,
  readLinkPreview: () => readLinkPreview,
  withCanonical: () => withCanonical,
  withContent: () => withContent,
  withPreview: () => withPreview,
  withStructuredData: () => withStructuredData,
  withTitle: () => withTitle
});
module.exports = __toCommonJS(linkPreview_util_exports);
var import_strings = require("../../config/strings.js");
var import_brand = require("../../core/brand.js");
var import_botIdentity = require("../bot/botIdentity.util.js");
var import_dashboard = require("../bot/dashboard.util.js");
const PREVIEW_WAIT_MS = 1500;
const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (character) => ESCAPES[character] ?? character);
}
function previewTags(preview) {
  const tags = [
    ["name", "description", preview.description],
    ["property", "og:type", "website"],
    ["property", "og:site_name", preview.name],
    ["property", "og:title", preview.name],
    ["property", "og:description", preview.description],
    ["name", "twitter:card", preview.wide ? "summary_large_image" : "summary"],
    ["name", "twitter:title", preview.name],
    ["name", "twitter:description", preview.description]
  ];
  if (preview.url !== null) tags.push(["property", "og:url", preview.url]);
  if (preview.imageUrl !== null) {
    tags.push(["property", "og:image", preview.imageUrl], ["name", "twitter:image", preview.imageUrl]);
  }
  return tags.map(([kind, key, value]) => `<meta ${kind}="${key}" content="${escapeHtml(value)}" />`).join("\n		");
}
function withPreview(index, preview) {
  if (!index.includes("</head>")) return index;
  const titled = index.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(preview.name)}</title>`);
  return titled.replace("</head>", () => `	${previewTags(preview)}
	</head>`);
}
function within(task, ms, fallback) {
  let timer;
  const late = new Promise((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms);
  });
  return Promise.race([task.catch(() => fallback), late]).finally(() => clearTimeout(timer));
}
function pageUrl(env, path) {
  const base = (0, import_dashboard.siteUrl)(env);
  if (base === null) return null;
  try {
    const url = new URL(base);
    url.pathname = path;
    return url.toString();
  } catch {
    return null;
  }
}
async function readLinkPreview(client, env, path) {
  const identity = await within((0, import_botIdentity.botIdentity)(client), PREVIEW_WAIT_MS, null);
  const name = identity?.name ?? (0, import_brand.botName)();
  const user = identity !== null && client.isReady() ? client.user : null;
  const banner = user === null ? identity?.bannerUrl ?? null : user.bannerURL({ extension: "png", size: 1024, forceStatic: true });
  const picture = user === null ? identity?.avatarUrl ?? null : user.displayAvatarURL({ extension: "png", size: 512, forceStatic: true });
  return {
    name,
    description: import_strings.strings.site.preview(name),
    imageUrl: banner ?? picture,
    wide: banner !== null && banner !== void 0,
    url: pageUrl(env, path)
  };
}
function withTitle(index, title) {
  return index.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`);
}
function withCanonical(index, url) {
  if (!index.includes("</head>")) return index;
  return index.replace("</head>", () => `	<link rel="canonical" href="${escapeHtml(url)}" />
	</head>`);
}
function withContent(index, html) {
  return index.replace(/<div id="?root"?><\/div>/, () => `<div id="root">${html}</div>`);
}
function withStructuredData(index, preview, repository) {
  if (!index.includes("</head>")) return index;
  const data = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: preview.name,
    description: preview.description,
    applicationCategory: "CommunicationApplication",
    operatingSystem: "Windows, macOS, Linux",
    license: "https://opensource.org/licenses/MIT",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    ...preview.url === null ? {} : { url: preview.url },
    ...preview.imageUrl === null ? {} : { image: preview.imageUrl },
    sameAs: [repository]
  };
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return index.replace("</head>", () => `	<script type="application/ld+json">${json}</script>
	</head>`);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  PREVIEW_WAIT_MS,
  escapeHtml,
  previewTags,
  readLinkPreview,
  withCanonical,
  withContent,
  withPreview,
  withStructuredData,
  withTitle
});
//# sourceMappingURL=linkPreview.util.js.map