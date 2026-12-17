# Slash and prefix

How one command answers to both the slash and the prefix, and how commands are grouped.


## Slash and prefix

Every command works both ways:

```text
/ban user:@someone reason:spamming
t?ban @someone spamming
```

The prefix is `t?` unless a server changes it, and capital letters don't matter, so `T?help` works too. A server's
admins can change it:

| Command                | What it does                                |
| ---------------------- | ------------------------------------------- |
| `/prefix show`         | Shows the current prefix                    |
| `/prefix set <prefix>` | Changes it                                  |
| `/prefix enable`       | Turns prefix commands on                    |
| `/prefix disable`      | Turns them off, leaving only slash commands |

Many commands also have short names for the prefix, such as `t?bal` for `t?balance`. [`commands.md`](commands.md) lists
them beside each command.

Some slash commands answer only you, which Discord shows as "Only you can see this". An ordinary message can't do that,
so the prefix version replies in the channel and deletes both messages after 20 seconds, with a countdown.

## Command categories

| Category   | What is in it                                                                   |
| ---------- | ------------------------------------------------------------------------------- |
| Economy    | Balance, work, daily, rob, heist, shop, pets, lottery and leaderboards          |
| Moderation | Ban, kick, mute, warn, cases, softban, lock, clear, roles and slowmode          |
| Info       | User, server and role info, profiles, help, `/ask` and Delete my data           |
| Settings   | AutoMod, raid protection, audit logging, auto-responders, schedules and welcome |
| Community  | Birthdays, polls, reminders, ideas, the starboard, join to create and more      |
| Fun        | ASCII art, fake tweets, IQ and other jokes                                      |
| Levelling  | Rank cards and the levelling settings                                           |
| Feedback   | Suggestions and bug reports, sent to the bot's developers                       |
| Music      | Play, queue, loop, shuffle, skip, volume and DJ roles                           |
| Casino     | Roulette, blackjack, slots, hi-lo, coinflip, dice, stats and bet limits         |
| Games      | Guess the number, guess the Pokémon, fast typing, rock paper scissors, 8-ball   |
| Giveaways  | Start, end, reroll and delete                                                   |
| Tickets    | Set up, check and switch off support tickets                                    |
| Owner      | Commands only the bot's owners can run                                          |

Discord allows a bot at most 100 slash commands, so some, such as `/casino`, `/game` and `/fun`, hold many subcommands
under one name.
