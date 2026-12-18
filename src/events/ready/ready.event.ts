import { ActivityType, type Client, Events } from "discord.js";
import { INTERVALS } from "@config/constants";
import { instanceConfig } from "@config/instance";
import { type TestifyClient } from "@core/client";
import { defineEvent } from "@core/event";
import { publishScope } from "@core/loader";
import { printBanner } from "@lib/bot";

export default defineEvent({
	name: Events.ClientReady,
	once: true,
	run(client, ready: Client<true>) {
		printBanner(client, ready, instanceConfig().defaultPrefix, publishScope(client), client.loaded);

		ready.user.setStatus("online");
		rotatePresence(client, ready);
		client.timers.every("presence", INTERVALS.presenceRotationMs, () => rotatePresence(client, ready));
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
