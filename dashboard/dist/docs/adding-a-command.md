# Adding a command

One file and defineCommand, then events, interactive panels and Components V2.


# Adding a command

Create **one file**. The loader finds it, `/help` lists it, and it works as both `/name` and `t?name`.

```ts
// src/commands/fun/coinflip.command.ts
import { defineCommand } from "@core/command";
import { reply, successEmbed } from "@lib/discord";

export default defineCommand({
	name: "coinflip",
	description: "Flips a coin.",
	category: "fun",
	aliases: ["flip", "cf"],
	async run(interaction) {
		const side = Math.random() < 0.5 ? "Heads" : "Tails";
		await reply(interaction, { embeds: [successEmbed(`🪙 ${side}!`)] });
	},
});
```

Full `Command` shape: `name`, `description`, `category` (required); then optional `options`, `subcommands`,
`aliases`, `permissions`, `botPermissions`, `cooldown` (ms), `guildOnly`, `ownerOnly`, `nsfw`, `private`, `run`,
`autocomplete`. `run` is optional when the command is nothing but subcommands.

Rules:

1. **`export default defineCommand({ … })`.** The loader fails start-up and names the file otherwise.
2. **`category` must be a key of `CATEGORIES`.** A typo is a compile error.
3. **Use `reply()` from `@lib/discord`**, never `interaction.reply` directly — it picks `reply` vs
   `editReply` vs `followUp` based on `deferred`/`replied`. Calling reply twice throws
   `InteractionAlreadyReplied`.
4. **Build embeds with `embed()` / `successEmbed()` / `errorEmbed()` from `@lib/discord`.** A
   `no-restricted-syntax` lint rule blocks bare `new EmbedBuilder()` outside the three files allowed to build
   them.
5. **Throw `UserFacingError` for anything the user did wrong.** See [errors](errors.md).
6. **Guard with the declarative fields** (`guildOnly`, `permissions`, …) rather than hand-rolled checks in
   `run`. `checks.ts` handles them uniformly and the failure messages stay consistent. A permission is judged in the
   channel the command ran in, overrides included, as Discord judges it: `memberPermissions` is Discord's own figure
   on a slash command and `permissionsIn` on a prefix one, because a role's permission alone let the bot act where the
   channel had taken it away.
7. **Use `inGuild(interaction)` / `asMember(interaction)` / `inTextChannel(interaction)`** from `@core/command`
   to narrow types after `guildOnly: true`. They throw a `UserFacingError` rather than returning null.
8. Run `npm run docs:commands` afterwards, and `npm run i18n:commands`, then add the new strings to each file in
   `assets/locales/commands/`. The suite names every one missing.
9. **If it belongs to a feature a host can switch off, name it under that feature in `shared/src/botFeatures.ts`**,
   with its buttons, jobs and help articles. A command, button or event that imports a switchable feature's own
   `src/lib` folder without being declared under it fails `botFeatures.test.ts`.

**A command that posts where it is told checks the bot can post there first.** `botPermissions` is asked of the
whole server and `isSendable()` only of the channel's type — `'send' in this`, read out of discord.js — so a channel
the bot cannot see passed both and Discord refused the post with 50001, which reached the reader as an unexpected
failure. `requirePostable(channel, readerLanguage(interaction), [what the post needs])` refuses first, naming the
channel and each permission missing (`iNeedIn`). `missingToPost` is the one rule behind it and behind
`canPostInChannel` and the panels' `pickedChannelId`: View Channel, then Send Messages, or Send Messages in Threads for
a thread. A panel's channel picker asks the same of the person choosing (`memberMissingToPost`), because the bot then
posts there for them: a manager could otherwise aim a greeting or a log into a staff channel they cannot write in,
which the dashboard's `requireReach` already refuses.

**A reason that reaches Discord's audit log goes through `auditReason`** in `src/lib/moderation/`, which cuts it to
Discord's 512 characters: past that Discord refuses the kick, ban, timeout or lock itself, and a moderator's name in
front of a 500-character reason is already past it.

**A bounded option is held on every surface.** Discord refuses a slash command's value outside its `min`, `max`,
`choices` or `maxLength`, but the prefix and the dashboard's runner read text, so `OptionReader` refuses it there
instead, and a choice typed in any case reads as the declared value. Nothing held the prefix to `min: 1` once, so
`t?lottery enter -1000` cost minus a thousand fees and paid the buyer. `prefix.test.ts` walks every bounded option
in the registry, just past its bound and on it, so a new command is covered with no edit.

**`private: true` is how a command answers only the person who ran it**, set on the command or on one
subcommand and applied by `dispatch` — never a hand-written `MessageFlags.Ephemeral`. On a slash command every
reply, deferral and follow-up goes out ephemeral. A message cannot be private, so a prefix run instead deletes its
reply and the message that ran it after `PRIVATE_TIDY_MS` (20 seconds), with a `<t:…:R>` countdown saying so. The
prefix side drops only the ephemeral flag: dropping every flag took Components V2 with it, and Discord refused every
panel run with the prefix. `tests/core/privateCommands.test.ts` pins the list. Anything the bot edits through the
channel later — the music panel, the casino's card tables — stays public, because a private message can only be
edited through its own interaction.

**Discord caps top-level commands at 100.** When close to it, group: move the file into a `subcommands/` folder
(which the loader does **not** scan) and expose it from a parent with `asSubcommand`:

```ts
// src/commands/fun/fun.command.ts
import { asSubcommand, defineCommand } from "@core/command";
import dadJoke from "@commands/fun/subcommands/dadJoke.command";

export default defineCommand({
	name: "fun",
	description: "Jokes, generators and other nonsense.",
	category: "fun",
	subcommands: [asSubcommand(dadJoke, ["dadjoke"])],
});
```

The folded-in file stays an ordinary command file — nothing inside it changes, and it keeps its own name as a
prefix alias, so `t?dad-joke` still works alongside `/fun dad-joke`.

# Adding an event

```ts
// src/events/create/guildCreate.event.ts
import { defineEvent } from "@core/event";

export default defineEvent({
	name: "guildCreate",
	once: false,
	async run(client, guild) {
		client.logger.info({ guildId: guild.id }, "[GUILD] Joined a new server");
	},
});
```

**The client comes first, then the event payload.** `defineEvent` is generic over the event name, so the payload
is correctly typed for whichever event you named — and a handler whose parameters are in the wrong order is a
compile error. In the original JS bot two features were silently dead for exactly that reason.

Group it into `ready/`, `command/`, `community/`, `create/`, `logging/` or `message/`. Any depth under
`src/events/` is scanned. `message/` holds only message handlers, which the loader registers differently, so an
event about messages that is not one — the starboard's reactions and deletes — goes in `community/`.

`once: true` for start-up work. Never register a handler both in a file and by hand elsewhere — the original
did, so every signal fired twice. An event that belongs to a feature a host can switch off is declared under it by its
file name, without `.event.ts`.

# Adding an interactive panel

This is the dominant UI pattern in the repo. Every panel is **two pieces**:

**1. A pure renderer in `src/lib/<domain>/<name>Panel.util.ts` or `<name>Screen.util.ts`** — state in, message out. No
database calls, no interaction object. This is what makes it unit-testable.

**2. A handler in `src/buttons/<name>.ts`** — `defineButton({ id, ownerOnly, run })`.

Both call the same renderer, so the first render and every re-render cannot drift. Examples to copy:
`shopScreen.util.ts` + `buttons/shop.ts`, `auditPanel.util.ts` + `buttons/auditLog.ts`,
`balancePanel.util.ts` + `buttons/balance.ts`, `inventoryScreen.util.ts` + `buttons/inventory.ts`.

A handler shows the next state with `redrawPanel` from `@lib/discord`, which edits the panel in place and answers
privately instead when its form was opened from somewhere the panel cannot be edited. A settings panel's on and off
button is `switchAction(enabled, ready)`, so every switch reads, colours and refuses the same way.

## Custom IDs

`customId(id, action, ...args)` builds `id:action:arg1:arg2`. `parseCustomId` splits it back. `id` selects the
handler and must be unique bot-wide; `action` and `args` arrive in the handler's `context`.

`customId()` **throws** if a part contains `:` or the result exceeds Discord's 100 characters — deliberately, so
you find out while writing rather than when Discord rejects the whole message.

## Two absolute rules about state

- **Never store per-interaction state on the client or in a module-level variable.** The original had
  `client.helpData` — global, single-slot, shared across every guild and user, so two people using `/help` at
  once corrupted each other's session.
- **Either encode the state in the custom ID, or re-read it from the database.** Encode small things (page
  number, selected id, section, tab). Re-read anything that will not fit — and re-read the stored config
  regardless before a write, so two admins with the panel open cannot overwrite each other.

  **100 characters goes further than it looks.** The audit panel needs a draft of up to 18 chosen event names,
  which will not fit as names — but it fits as 18 bits: one per event at its index in `AUDIT_EVENTS`, written in
  base 36, four characters for the lot (`encodeEvents` / `decodeEvents`). That is what makes a Save button
  possible there. The rule when you pack state this way: **the database still stores names.** A mask only ever
  travels inside a live message, so reordering the source array can at worst misread a panel left open across a
  deploy, rather than silently corrupting a stored config.

## `ownerOnly`

Set `ownerOnly: true` on the handler and **put the invoking user's ID last** in every custom ID it builds. The
router compares the last argument, and refuses everybody a custom ID with nothing after its action. This is a convention the router depends on; test it
(`expect(parseCustomId(id).args.at(-1)).toBe(OWNER)`).

## Re-read before you write

Every handler branch that changes data must re-read the record rather than trusting what the message was
rendered with. A balance shown 30 seconds ago may already be spent.

## Never offer someone else's data as actionable

If a panel can display another user (`/balance @someone`, `/inventory @someone`), render it **read-only**. A Use
or Buy button beside their items that spends _your_ balance is a real bug — it happened, and there are tests
pinning it now.

# Components V2

`src/lib/discord/containers.util.ts` is the helper layer. Prefer V2 whenever a control belongs **beside** the thing it
acts on — a Buy button next to an item, a Use button next to an inventory row — instead of a row of buttons under
a list where the reader has to count to match them up.

```ts
import { button, row } from "@lib/discord/components.util";
import {
	container,
	containerMessage,
	type ContainerPart,
	divider,
	sectionWithButton,
	text,
} from "@lib/discord/containers.util";

const parts: ContainerPart[] = [text("## 🛒 Shop"), divider()];
parts.push(sectionWithButton("**🎣 Fishing Rod** — 2,500", button({ id, label: "Buy" })));

return containerMessage(container({ category: "economy", parts }));
```

Helpers: `text`, `divider({ large?, spacer? })`, `sectionWithButton`, `sectionWithThumbnail`, `gallery`,
`container({ category?, parts })`, `containerMessage`.
Also in `components.util.ts`: `button`, `row`, `select`, `selectRow`, `option`, `channelSelect`, `roleSelect`,
`confirmRow`, `navRow`, `quickAmountRow`, `modalForm`, `disableAll`.

**Pre-tick a select and it becomes the list, not just an add box.** `roleSelect({ defaultRoleIds })` and
`channelSelect({ defaultChannelIds })` render the current selection as already chosen, so removing something is
deselecting it — no second "remove" control to build, and no way for the menu and the list above it to disagree.
Pair it with `minValues: 0`, or emptying the list is impossible. The levelling panel's boost roles and ignore
lists both work this way.

**Two rules Discord enforces, both easy to get wrong:**

1. A V2 message **must** set `MessageFlags.IsComponentsV2`.
2. That flag makes `content` and `embeds` **illegal** on the same message.

`containerMessage()` handles both, so a caller cannot send a half-converted payload. The practical consequence:
**you cannot attach a loose action row next to a container.** A confirm step has to be rendered _inside_ the
container — see `sellConfirmScreen` in `shopScreen.util.ts`.

**A button can only turn a message into the same kind:** once a message is V2 it cannot be edited back into
embeds, so every screen a V2 panel leads to has to be V2 too. Deposit on `/balance` swapped in an embed chooser and Discord refused the whole update;
`balanceButtons.test.ts` now presses every button on that panel and fails on an update that is not V2. Where a step
is opened from a hub, it carries that in its custom ID and offers a way back — the shop's `from: "balance"` and the
money chooser's `-bal` action both lead to the balance panel's own `refresh`.

Gotchas found the hard way:

- **Type `parts` as `ContainerPart[]` explicitly.** TypeScript otherwise narrows the array from its initial
  literal and rejects sections and rows appended later.
- `container()` resolves `categoryColour`'s named colour to the number `setAccentColor` needs, so every panel's
  stripe says which part of the bot it is; a colour discord.js cannot read falls back to `theme.colours.default`
  rather than throwing. A colour is never worth failing a message over.
- **Component text is cut to Discord's caps in `components.util.ts`** — button labels, placeholders, option text,
  modal titles and labels (`CAPS`) — because discord.js throws on longer text and the whole message fails.
- Discord caps a V2 message at 40 components. Page long lists (the shop uses 5 entries per page), or, for a list
  capped at 25, pick from one select menu (the auto-responder and scheduled message panels).
- **A panel that shows typed text, or names a member or a role, goes out through `withoutPings`.** A container's
  text pings whoever it mentions, and a prefix run posts the panel where everybody can see it, so a reply reading
  `@everyone` would ping them all — and so would the music panel's requester, the levelling panel's reward roles, a
  role menu, an idea or a reminder.
- **A message pings a role or everyone only when it says so.** `TestifyClient` sets `allowedMentions` to
  `{ parse: ["users"] }`, so a send that names no mentions of its own pings the people it names and nothing else; a
  giveaway's prize once pinged `@everyone` through its win message, which Manage Server alone could not otherwise do.
  A message that pings a role names it in its own `allowedMentions`: a ticket's staff role, mod mail's and a report's
  chosen role, a raid alert's and an announcement's. Each of those roles is one its chooser could ping themselves: a
  role members cannot mention needs Mention Everyone (`pingProblem` in `src/lib/roles/`), on Discord and the dashboard
  alike, and a role already chosen is kept whoever saves the other settings. A ticket's staff role is never @everyone.

Embeds are still correct for one-shot results — `/beg`, `/rob`, `/work` — where buttons would add noise. Do not
convert something just to convert it.
