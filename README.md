# Narrative Dice for Owlbear Rodeo

3D narrative dice for [Owlbear Rodeo](https://owlbear.rodeo), made for Genesys-compatible games.
Roll your pool, and the successes, advantages, triumphs and despairs are counted for you.
Everyone at the table sees the roll in a shared log, and a Story Point pool keeps track of the
light and dark tokens. It is free and open source.

> Not affiliated with, endorsed by or sponsored by Fantasy Flight Games, Edge Studio or Owlbear
> Rodeo. The dice symbols are original drawings.

## Contents

1. [Adding it to your room](#adding-it-to-your-room)
2. [Quick start: players](#quick-start-players)
3. [Quick start: the GM](#quick-start-the-gm)
4. [A tour of the screen](#a-tour-of-the-screen)
5. [Rolling dice](#rolling-dice)
6. [Reading a result](#reading-a-result)
7. [Private rolls](#private-rolls)
8. [The roll log](#the-roll-log)
9. [The Story Point pool](#the-story-point-pool)
10. [Phones and tablets](#phones-and-tablets)
11. [Troubleshooting](#troubleshooting)
12. [Known limits](#known-limits)
13. [Made with AI help](#made-with-ai-help)
14. [Support](#support)
15. [For developers](#for-developers)
16. [License and credits](#license-and-credits)

## Installing the extension

Every player who wants to roll needs the extension added to their own Owlbear Rodeo profile, and
the room needs to have it switched on.

1. In Owlbear Rodeo, open your profile menu and choose **Add Extension**.
2. Paste this link and confirm:

   ```
   https://narrative-dice.slatediceaction.com/manifest.json
   ```

3. Open your room's settings (or tick the extension when you create a new room) and switch
   **Narrative Dice** on.
4. Open the room. The Narrative Dice button appears in the toolbar.

Because it is added by link and not from the official store, Owlbear Rodeo may show a note that
the extension is not verified. That is expected.

## Quick start: players

So the game starts in five minutes and you have never used it:

1. Click the **Narrative Dice** button in the toolbar. The dice tray opens.
2. Click the coloured dice you need: a green ability die for each rank of the characteristic and
   skill, a yellow proficiency die for each rank you upgraded, a blue boost die for each helpful
   bit of the scene.
3. Click one of the difficulty chips (hover to see **Easy**, **Average**, **Hard** and so on) to
   set the purple difficulty dice. Add black setback dice by hand.
4. Press **Roll**. The dice are thrown, and the result is shown on top of the tray.
5. Everyone in the room sees your roll in the log.

That is all you need to play. The rest of this page explains the extras.

## Quick start: the GM

You roll the same way as the players. Three things are yours:

1. **The dark side of the Story Point pool.** It is the small bar in the bottom right corner. Press
   the dark side to spend a GM point. See [The Story Point pool](#the-story-point-pool).
2. **The three dots on the pool.** They open a window where you set how many points each side
   has, or reset both to 0.
3. **A GM tag.** Your rolls in the log carry a small GM tag, so players can tell them apart.

## A tour of the screen

1. **The dice bar.** One button per kind of die. Click to add a die to the tray. Right-click to
   remove one.
2. **The difficulty chips.** Shortcuts that add the right number of purple difficulty dice.
3. **The added symbols bar.** For symbols that do not come from a die, such as the automatic
   advantage from a talent or a piece of gear.
4. **The tray.** Where the 3D dice are thrown.
5. **The Roll and Clear buttons.** Roll throws the dice. Clear empties the tray.
6. **The side switches.** The eye makes your rolls private. The speaker turns the dice sounds on
   and off.
7. **The result display.** Appears on top of the tray after a roll.
8. **The roll log.** A panel in the bottom right corner with every roll at the table.
9. **The Story Point pool.** A small bar under the roll log.

## Rolling dice

### The dice

| Colour | Die            | What it is for                 |
| ------ | -------------- | ------------------------------ |
| Blue   | Boost          | Helpful circumstances          |
| Black  | Setback        | Hindering circumstances        |
| Green  | Ability        | Your characteristic and skill  |
| Purple | Difficulty     | How hard the task is           |
| Yellow | Proficiency    | An upgraded ability die        |
| Red    | Challenge      | An upgraded difficulty die     |
| Grey   | Light and dark | Force rolls (only counts pips) |

Click a die button to add one die. Hover over a button to see its name. The tray shows how many
dice of each kind you have.

### Difficulty chips

Each chip shows the purple dice it adds, and its name appears when you hover over it: **Simple**
(no dice), **Easy** (1), **Average** (2), **Hard** (3), **Daunting** (4) and **Formidable** (5).
Pressing a chip sets the number of difficulty dice to that amount, and the chip for the current
count is highlighted.

### Added symbols

Some talents and items add symbols to a roll without any die. The added symbols bar lets you put
up to nine of each symbol into the roll: successes, failures, advantages, threats, triumphs,
despairs, and the light and dark pips. Left-click adds one, right-click removes one. They are
counted together with the dice, and a small note on the result says that symbols were added by
hand.

### Throwing

Press **Roll** to throw the dice. Hold the button down to throw harder, and let go to throw. A
weak throw rolls the dice gently, and a strong one sends them across the tray. Dice start in
different places each time, so every throw looks a little different.

### Roll again and clear

After a roll, the result display has two buttons: **Roll again** throws the same pool once more,
and **Clear** empties the tray so you can start a new pool.

## Reading a result

The result display shows the outcome in words, such as **Success** or **Failure**, and the symbols
that are left after everything cancels out:

- Successes and failures cancel each other. A triumph counts as a success, and a despair counts
  as a failure. A tie is a failure.
- Advantages and threats cancel each other.
- Triumphs and despairs are always shown. They never cancel each other.
- Light and dark pips are only counted. A roll made only of light and dark dice has no success or
  failure.

To see every die, press the button to show what each die rolled. It lists the face of each die so
you can check the count.

## Private rolls

Press the **eye** switch to make your rolls private. A private roll is thrown on your own screen
and appears only in your own log, with a **Private** tag. Nobody else sees it. Press the eye again
to roll in public.

## The roll log

Every public roll at the table is added to the log: who rolled, how long ago, the dice, and the
result. Rolls from the GM carry a **GM** tag, and your own private rolls carry a **Private** tag.

- **Load this pool.** Press this on any card to put the same dice in your tray. Handy for "I'll do
  what she just did."
- **Sound.** A quiet sound plays when another player's roll arrives while the log is open. It
  follows the speaker switch.
- **Clear log.** The **Clear log** button empties your own log after you confirm. It only affects
  you. Nobody else's log changes, and it cannot be undone.
- **How long it stays.** Each browser keeps its own copy of the log for 14 days, so a reload does
  not empty it.

Because each player keeps their own log, the logs can differ if a player was away or offline.
That is normal.

## The Story Point pool

The pool is shared by the whole table. It is the small bar in the bottom right corner, under the
roll log. It holds tokens that have two sides: the **light side** belongs to the players and the
**dark side** belongs to the GM.

- **Spend a point.** Press your side. One token is spent and flips to the other side. A player
  spends a light point, and the GM gets a dark one. The GM spends a dark point, and the players
  get a light one.
- **Undo.** Press the other side to flip a token back.
- **Setting it up (GM).** Press the three dots to open the settings window. Add or remove points
  for each side, or press **Reset both to 0**. Each side holds up to 99.
- **Everyone sees the same numbers.** A change is saved in the room, so all players see it. If a
  change could not be saved, the pill shows a warning.

## Phones and tablets

The extension works on phones and tablets, in light and dark theme. Two things to know:

- On a small screen the Story Point pill sits in the corner and can cover the GM's asset tray.
  The GM can collapse the tray to reach the pill.
- If the screen locks or the browser goes to the background, rolls and Story Point changes made
  meanwhile can be missed. See [Known limits](#known-limits).

## Troubleshooting

**The dice button is not in the toolbar.**
Check that the extension is switched on in the room's settings, and that you added it to your own
profile. Reload the room page.

**I do not see other players' rolls, or the Story Point numbers are out of date.**
This happens after a phone or tablet sleeps. Reload the whole Owlbear Rodeo page, not just the
extension. This is a limit of how Owlbear Rodeo delivers messages. Dice+ behaves the same way.

**The Story Point pill covers something.**
It sits in the bottom right corner. On phones and tablets the GM can collapse the asset tray.
Without a scene the panels sit a little further from the edge, because Owlbear Rodeo has no
screen size to place them by until a scene is open.

**I cleared my log by mistake.**
It cannot be brought back. Clearing only affects your own log.

**The dice are very slow or the page stutters.**
The 3D dice need some graphics power. Close other heavy tabs, and try turning off browser
extensions that change web pages.

**Something else is wrong.**
Please [open an issue](https://github.com/joefrenky/obr-narrative-dice/issues) with your browser,
your device, and what you did.

## Known limits

- **Sleeping phones and tablets** miss rolls and Story Point changes until the Owlbear Rodeo page
  is reloaded. Owlbear Rodeo's own copy of the room data goes stale while the device sleeps.
- **The Story Point pill** can overlap the GM's asset tray on tablets and phones.
- **Without a scene** the pill and the log sit a little further from the right edge.
- **Logs are per player.** They are not synchronised, so each player's log shows what that
  browser received.

## Made with AI help

This extension was built with the help of an AI coding assistant, Claude by Anthropic. The author
decided what it should do, tested it on desktops, phones and tablets, and takes responsibility for
it. Commits made with the assistant's help say so in their messages. Owlbear Rodeo's extension
store does not accept AI-assisted extensions, which is why this one is installed by link and is
not in the store.

## Support

- Bugs and ideas: [GitHub Issues](https://github.com/joefrenky/obr-narrative-dice/issues)

## For developers

You need Node.js 22.13 or newer. If you use nvm, run `nvm use` in the project folder.

```bash
npm install        # install dependencies
npm run dev        # start the development server
npm run check      # typecheck, lint, formatting check and tests, all in one
npm run build      # build the static files in dist/
```

To try a local build, run `npm run dev` and add `http://localhost:5173/manifest.json` as the
extension link in Owlbear Rodeo. The build output is plain static files, so any static host
works. `public/_headers` lets Owlbear Rodeo load the files from your site.

All the dice rules live in `src/dice/`, and the 3D parts live in `src/dice3d/`. Each file starts
with a comment saying what it is for, and every file has a matching `.test.ts` next to it.

| I want to...                                     | Edit this file                                       |
| ------------------------------------------------ | ---------------------------------------------------- |
| Change the symbols on a die face                 | `dieFaces.ts`                                        |
| Change how successes, advantages etc. cancel out | `summarizeRoll.ts`                                   |
| Change the sounds                                | `diceSounds.ts`, `impactSounds.ts`, `assets/sounds/` |
| Change how hard and how far dice are thrown      | `diceThrow.ts`, `charge.ts`                          |
| Change what is sent between players              | `owlbear/rollMessage.ts`                             |
| Move the story point pill                        | `storyPoints/poolPopovers.ts`                        |
| Move the roll log                                | `background/logPopover.ts`                           |
| Add or rename a kind of die                      | `dieTypes.ts`, then `dieFaces.ts`                    |

See [DESIGN.md](DESIGN.md) for how the pieces fit together. Names are plain words, every file and
function has a plain-language comment, and Prettier and ESLint check the code. Run
`npm run check` before committing.

## License and credits

GPL-3.0. See [LICENSE](LICENSE).

This project is based on the open-source
[Owlbear Rodeo dice roller](https://github.com/owlbear-rodeo/dice) (GPL-3.0, copyright 2023
Owlbear Rodeo). The 3D dice models, tray, textures, lighting and sounds are Owlbear's files, and
the throwing physics is adapted from their code, here for the narrative dice. Changes are listed
in the git history.

**Sounds.** The dice impact sounds (dice, wood and leather) and the dice shake sound in
`src/assets/sounds/` are the "medium" recordings from the Owlbear Rodeo dice roller, used under
its GPL-3.0 license. It does not say who made them. If you know where they came from, please tell
us so this credit can be made exact. The generated sounds in `src/audio/diceSounds.ts` play while
the recordings load.

**Font.** The extension uses the Roboto font, the same one Owlbear Rodeo uses, through the
[`@fontsource/roboto`](https://fontsource.org/fonts/roboto) package, under the SIL Open Font
License 1.1.
