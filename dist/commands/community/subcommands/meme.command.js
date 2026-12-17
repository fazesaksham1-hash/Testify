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
var meme_command_exports = {};
__export(meme_command_exports, {
  default: () => meme_command_default
});
module.exports = __toCommonJS(meme_command_exports);
var import_node_crypto = require("node:crypto");
var import_zod = require("zod");
var import_brand = require("../../../core/brand.js");
var import_command = require("../../../core/command.js");
var import_errors = require("../../../core/errors.js");
var import_discord = require("../../../lib/discord/index.js");
var import_format = require("../../../lib/format/index.js");
var import_infra = require("../../../lib/infra/index.js");
const listingSchema = import_zod.z.object({
  data: import_zod.z.object({
    children: import_zod.z.array(
      import_zod.z.object({
        data: import_zod.z.object({
          title: import_zod.z.string(),
          url: import_zod.z.string(),
          permalink: import_zod.z.string(),
          ups: import_zod.z.number().default(0),
          num_comments: import_zod.z.number().default(0),
          over_18: import_zod.z.boolean().default(false),
          is_video: import_zod.z.boolean().default(false),
          subreddit_name_prefixed: import_zod.z.string()
        })
      })
    )
  })
});
const SUBREDDITS = ["memes", "dankmemes", "me_irl", "wholesomememes", "ProgrammerHumor"];
var meme_command_default = (0, import_command.defineCommand)({
  name: "meme",
  description: "Fetches a random meme from Reddit.",
  category: "community",
  cooldown: 5e3,
  options: [
    {
      name: "subreddit",
      description: "Which subreddit to pull from.",
      type: "string",
      choices: SUBREDDITS.map((name) => ({ name, value: name }))
    }
  ],
  async run(interaction) {
    await interaction.deferReply();
    const subreddit = interaction.options.getString("subreddit") ?? SUBREDDITS[(0, import_node_crypto.randomInt)(SUBREDDITS.length)] ?? SUBREDDITS[0];
    const listing = await (0, import_infra.fetchJson)("reddit", `https://www.reddit.com/r/${subreddit}/hot.json`, listingSchema, {
      query: { limit: 60 },
      headers: { "User-Agent": `${(0, import_brand.botName)()} Discord bot` }
    });
    const nsfwAllowed = (0, import_discord.ageRestricted)(interaction.channel);
    const posts = listing.data.children.map((child) => child.data).filter((post2) => !post2.is_video && (nsfwAllowed || !post2.over_18)).filter((post2) => /\.(png|jpe?g|gif|webp)$/i.test(post2.url));
    const post = posts[Math.floor(Math.random() * posts.length)];
    if (!post) throw new import_errors.UserFacingError("I could not find a suitable meme just now. Try again.");
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "community",
          title: post.title,
          url: `https://reddit.com${post.permalink}`,
          image: post.url,
          footer: `${post.subreddit_name_prefixed} \xB7 \u2B06 ${(0, import_format.formatNumber)(post.ups)} \xB7 \u{1F4AC} ${(0, import_format.formatNumber)(post.num_comments)}`
        })
      ]
    });
  }
});
//# sourceMappingURL=meme.command.js.map