import { ActivityType, type Client, Events } from "discord.js";
import { INTERVALS } from "@config/constants";
import { instanceConfig } from "@config/instance";
import { type TestifyClient } from "@core/client";
import { defineEvent } from "@core/event";
import { publishScope } from "@core/loader";
import { PremiumModel } from "@database/models/Premium";
import { embed, printBanner } from "@lib/discord";
import { discordTime } from "@lib/format";

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;
const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;

export default defineEvent({
	name: Events.ClientReady,
	once: true,
	run(client, ready: Client<true>) {
		printBanner(client, ready, instanceConfig().defaultPrefix, publishScope(client), client.loaded);

		ready.user.setStatus("online");
		rotatePresence(client, ready);
		client.timers.every("presence", INTERVALS.presenceRotationMs, () => rotatePresence(client, ready));

		// Check expiring subscriptions on startup and every 12 hours
		void checkExpiringSubscriptions(ready);
		client.timers.every("premium-expiry-check", TWELVE_HOURS_MS, () => {
			void checkExpiringSubscriptions(ready);
		});
	},
});

let statusIndex = 0;

function rotatePresence(client: TestifyClient, ready: Client<true>): void {
	const members = ready.guilds.cache.reduce((total, guild) => total + guild.memberCount, 0);

	const activities = [
		{
			type: ActivityType.Streaming,
			name: "👑 /premium • ₹49/mo",
			url: "https://twitch.tv",
		},
		{
			type: ActivityType.Listening,
			name: `⚡ /help • ${client.commands.size}+ Commands`,
		},
		{
			type: ActivityType.Watching,
			name: `🛡️ ${ready.guilds.cache.size} Servers & ${members} Members`,
		},
		{
			type: ActivityType.Playing,
			name: "🌐 Velox Web Dashboard",
		},
	] as const;

	const activity = activities[statusIndex % activities.length];
	statusIndex += 1;

	if (activity) {
		ready.user.setPresence({
			activities: [
				"url" in activity
					? { name: activity.name, type: activity.type, url: activity.url }
					: { name: activity.name, type: activity.type },
			],
		});
	}
}

async function checkExpiringSubscriptions(ready: Client<true>): Promise<void> {
	try {
		const now = new Date();
		const threshold = new Date(now.getTime() + TWO_DAYS_MS);

		const expiringSoon = await PremiumModel.find({
			expiresAt: { $gt: now, $lte: threshold },
			reminded: { $ne: true },
		});

		for (const sub of expiringSoon) {
			const guild = ready.guilds.cache.get(sub.targetId);
			if (!guild) continue;

			const owner = await guild.fetchOwner().catch(() => null);
			if (owner) {
				await owner
					.send({
						embeds: [
							embed({
								category: "info",
								title: "⏳ Velox Premium Expiring Soon!",
								description: [
									`Hello **${owner.user.username}**, your **Velox Premium** subscription for **${guild.name}** will expire ${discordTime(sub.expiresAt, "R")}!`,
									"",
									"Renew now to keep **Audit Logs**, **Leveling**, **Anti-Raid**, and **AutoMod** active without interruption.",
									"👉 Run **`/premium`** in your server or visit our [Support Server](https://discord.gg) to renew for **₹49/mo**!",
								].join("\n"),
							}),
						],
					})
					.catch(() => null);
			}

			sub.reminded = true;
			await sub.save();
		}
	} catch {
		// Ignore background check errors silently
	}
}
