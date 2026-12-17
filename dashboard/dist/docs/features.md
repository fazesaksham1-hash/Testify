# Switching features off

Run the bot without music, the casino or anything else you do not want.


## Switching features off

Not every server wants a casino, and not every host wants music. To run the bot without some features, name them in
`DISABLED_FEATURES` in your `.env`, separated by commas, and restart:

```ini
DISABLED_FEATURES=music,casino
```

A feature that is off is removed everywhere: its commands leave Discord's menu, `/help` and the help articles, and its
dashboard screens leave the sidebar. If someone presses a button on an old message from that feature, the bot replies
that the feature is off.

| Feature      | What goes                                                         |
| ------------ | ----------------------------------------------------------------- |
| `music`      | `/play`, `/music` and the music panel                             |
| `economy`    | Wallets, work, the shop, pets, heists and the money leaderboard   |
| `casino`     | `/casino` and its six games                                       |
| `lottery`    | `/lottery` and its draws                                          |
| `treasure`   | Money that drops in chat                                          |
| `levelling`  | XP, `/rank`, level rewards and the levels leaderboard             |
| `tickets`    | `/ticket` and the ticket panel                                    |
| `giveaways`  | `/giveaway`                                                       |
| `games`      | `/game`                                                           |
| `fun`        | `/fun` and `/how`                                                 |
| `modmail`    | `/modmail`, its direct messages and the **Report message** action |
| `appeals`    | `/appeals` and the ban appeal page                                |
| `starboard`  | `/starboard` and the **Add to starboard** action                  |
| `ideas`      | `/idea`                                                           |
| `temp-voice` | Join-to-create voice channels                                     |
| `birthdays`  | `/birthday` and its posts                                         |
| `invites`    | Invite tracking                                                   |

The casino, the lottery and treasure use the economy's money, so switching off `economy` switches them off too. A
misspelt name stops the bot at start-up and lists the real ones. Nothing is deleted: a feature switched back on finds
its settings where they were.

Each feature is declared once, in [`shared/src/botFeatures.ts`](../shared/src/botFeatures.ts), with everything it owns.
