# Design decisions (version 1)

This file records what we decided before writing any code, so the reasons
are not lost. Change it when a decision changes.

## What this is

A 3D narrative dice roller, shared roll log and story point pool for Owlbear
Rodeo. Unofficial, made for Genesys-compatible games. The extension covers what
the table needs around a roll. Anything about tokens on the map or about a
character belongs in a separate extension (see "Not in version 1").

## Version 1 scope

### Dice and rolling

- 3D dice tumble in a toolbar popover and are synced live for everyone in the room (the dice page, tray, preview and hold-to-charge throw work now; each finished roll is shared with the room, but other players do not yet watch the dice tumble).
- The look, physics and throw are ported from Owlbear Rodeo's open-source dice roller (https://github.com/owlbear-rodeo/dice). The dice faces show our own symbols.
- Hold the Roll button to charge: the waiting dice shake and the throw gets harder (up to 10 times faster).
- Standard Genesys colors (ability green, proficiency yellow, boost blue,
  difficulty purple, challenge red, setback black). Symbols are our own drawings.
- Symbols must read at any angle, because a die lands any way up. So good and bad
  symbols differ in shape or by solid versus hollow (solid triangle = advantage, hollow
  triangle = threat, solid star = triumph, solid skull = despair), not by pointing up or
  down. Despair was a hollow star at first, but that looked too much like triumph at
  small sizes, and a star pointing down was rejected (it reads as an inverted pentagram,
  and a die can show it at any angle). The skull is one shape with an evenodd fill for the
  eyes and nose (`src/dice/skullShape.ts`), shared by the icons and the die faces, with no
  teeth so it reads at 14px.
- Light and dark die: a seventh die (a d12 in mid gray, behind its own gap in the bar). It
  has only pips and no part in success or failure: six faces show one dark pip, one shows two
  dark, two show one light and three show two light. Pips use the same pale and near-black
  discs as the story point pool (`PIP_COLORS`). Light and dark pips are only counted, never
  cancelled against each other. A roll made only of these dice says "N light, N dark" and not
  "Failure". Old saved logs and messages still load, because faces are rebuilt from the die
  kind and face number. Pips can also be added by hand, like the six other symbols (the last two buttons in the symbols bar), for effects that grant one or to correct a roll. The saved symbols are eight numbers, and a message or log from before the pips existed, with six, reads as zero pips.
- Layout: one tall panel. Owlbear sets the height, and the extension sets its own width from it (like Owlbear's dice roller does) so the tray fills the window. A dark dice bar runs down the left, with the sound and private-roll switches at its bottom. The difficulty chips are centered in a short rounded panel above the tray, and the result shows over the tray's top edge. The roll log is kept by a background page (`src/background`, see below);
- Pool builder: the tray opens empty, with no hint (a tutorial page explains the tool). Tap to add dice, right-click to remove one. Touch screens have no right-click, so there the cross in the tray (see below) clears everything and you start again. Removing a single die or symbol by touch was considered and left out: tapping a die in the tray starts a throw, and a long press would be hard to discover. Upgrading and downgrading dice (for example from a story point) is not in the page. The rules were written and checked (an upgrade with nothing to swap adds a plain die, a downgrade with nothing to swap does nothing, upgrades go first) and then removed as unused. They are in the git history, in `src/dice/adjustPool.ts`.
- Difficulty presets: Easy, Average, Hard, Daunting, Formidable.
- Added symbols: under the dice in the dice bar, eight small buttons (success, failure, advantage, threat, triumph, despair, light pip, dark pip) add symbols to the roll by hand, such as a talent's automatic advantage. Tap to add, right-click to remove, up to 9 of each. They count together with the dice when the result is worked out (`src/dice/fixedSymbols.ts`, `summarizeRoll`), show as an "Added" line in the breakdown, belong to one roll: they stay while you roll the same thing again, and go when you change the dice, the difficulty or the symbols after a roll, or clear the pool. The reroll button on a log card loads a roll's added symbols along with its dice. The buttons tell screen readers how many are added. The roll message carries them too (checked on receipt: whole numbers from 0 to 9, and a message from an older version without them means none), so every player's log card works out the same result. A card shows them as a "+ ✓2 ▲1" chip after the dice and as an "Added" line in its breakdown.
- Tray while the setup waits: dice or symbols added by hand bring up the dark shade and a cross at the top that clears both. Symbols are listed under the cross as plain labels (not buttons, so presses go through to the tray). Symbols alone cannot be rolled, so with no die in the pool the text "ADD A DIE TO ROLL" sits where the Roll button appears once a die is added. When the dice are thrown the shade, cross and labels go, and the result lists the symbols with the dice (`src/ui/AddedSymbolsNote.tsx`). The hint and the labels take their own width (`width: max-content`), because an element placed at 50% from the left would otherwise get only half the tray and wrap.
- Result summary: a large "Success" or "Failure" headline over a row of the symbols left after cancelling (drawn like the die symbols; only symbols that apply show). Roll-again is top left and close (clears the tray) top right. It fades in once every die has stopped. Tapping the headline shows what each die rolled. After a throw, blank dice dim and triumph and despair dice glow. A private roll shows a crossed-out eye next to the headline. The result is announced to screen readers.

### Roll log

- Shared by the room (works now: who rolled, the pool and the result; there is no roll label, see "Not in version 1"). Messages from other players are checked, and the faces and summary are rebuilt on each page, never trusted.
- A background page (`background.html`, started by `background_url` in the manifest) listens for everyone's rolls and keeps the log in memory (`src/log/rollLog.ts`), so rolls made while the dice popover is closed are not lost. It sends the whole log to this player's own pages on `LOG_STATE_CHANNEL` (destination `LOCAL`) after every change, and when a page asks on `LOG_REQUEST_CHANNEL`. The dice popover only sends rolls.
- The log popover (`log.html`, drawn by `src/log/LogPanel.tsx`) asks the background page for the log and shows it: the latest roll as a large card at the bottom, the older rolls as small cards above it (each card shows who rolled and when, the dice as they landed, drawn small in the order yellow, green, blue, red, purple, black, and under them the result in words such as "1 Failure, 3 Advantages", the successes or failures green or red, the rest plain; triumph dice glow gold and despair dice red, like in the tray; large cards draw the dice at 40px with their symbols, small cards at 20px as plain shapes with blank dice dimmed, 100px narrower than the large card). While the log is open, a new roll slides up and glows in its roller's color and the roll it pushes up slides up with it (not with reduced motion, and not for rolls that arrive while it is closed) (the list scrolls once there are more than four), and a round chevron button with "Clear log" under them. Closed, only the buttons are left, with a badge counting the rolls made since it was closed. Open or closed and the last roll seen are remembered in the browser (`localStorage`). Hovering the name and time on a card shows the exact time. While the log is open, a roll from another player plays two quiet dice clicks (`src/log/useRollSound.ts`; never for your own rolls, old rolls or when the dice sound switch is off, whose setting the dice popover saves in `localStorage`). Browsers may refuse sound in a popover nobody has tapped, in which case it stays silent. The popover resizes itself to fit its content so it blocks as little of the map as possible.
- The log follows Owlbear's theme: `useOwlbearTheme` reads it from the SDK (and listens for changes) and sets CSS variables such as `--obr-paper`, `--obr-text` and `--obr-primary` (`src/owlbear/themeVariables.ts`). The log's stylesheets use those variables with fallbacks, so it also looks right outside Owlbear. The dice popover follows it too, for the panel color, the text and the washes behind the buttons (the dice bar, the symbol buttons, the toggles and the difficulty chips, which mix the text color into transparent). The tray itself stays dark in both themes, like Owlbear's own dice roller, and the result overlay on it keeps its own white text.
- Clear log is for everyone, and only ever clears the log of the person who pressed it: the button is shown to every player and the GM, and the clear message goes only to that person's own background page (`LOG_CLEAR_CHANNEL`, destination LOCAL), so nobody else's log is touched and there is no role check. A clear for everyone was dropped because the message, and the time of the clear saved in the room, never reach a phone that is asleep (see the story point note), which left such a phone with old rolls and no way to remove them.
- With no scene open Owlbear answers "No scene found" when asked for the window size, so the pill and the log are anchored to the corner of the window instead (`src/owlbear/cornerPlacement.ts`, the way Owlbear's own dice extension places its popover). Owlbear then keeps each one the same distance from every edge, so each takes its larger margin on the right as well as the bottom (the pill 58px and the log 98px, so they stay stacked and the log ends about 40px further in than the pill), and when a scene is opened they are placed again at their exact spots (`OBR.scene.onReadyChange` in `src/background/main.ts`). The log has no height limit without a scene, since the window's height is not known.
- The background page opens the log popover when a roll arrives (`openLogPopoverOnce` in `src/background/logPopover.ts`). It is anchored by its bottom right corner near the bottom right of the map (the margins are constants at the top of that file), so it grows upwards. Opening and moving a popover is done by Owlbear, so the exact position and how it behaves when the content changes size need checking in Owlbear.
- The log has a maximum height: the space between the top of the window and its bottom right corner (with 12px to spare). The background page works it out when it opens the popover and puts it in the address (`/log.html?maxHeight=…`, read in `LogApp.tsx`), and the older-rolls list shrinks and scrolls to fit. Without the cap, an expanded large card in a short window made the popover taller than the space above its corner, and Owlbear pushed it down to keep its top on screen, over the story point pill. The window is checked again, and the popover reopened, after every resize, so the cap follows it.
- Known limitation: the log blinks briefly whenever its popover changes height (opening or closing it, a new roll, expanding a card while the list is shorter than its cap). Owlbear redraws a popover every time its size is set, and a popover cannot be sent a size without that. The blink stops once the list of older rolls has reached its four-card cap, because it then scrolls and expanding a small card no longer changes the popover's height. The log page only sends a height when it differs from the last one it sent. A fixed, full-height popover would stop the blink but would cover a large part of the map, since a transparent popover still blocks clicks on it. Another extension's log popover (Dice+) shows the same blink. If it is wanted gone later, the ideas are to grow the popover in steps (fewer resizes, at most one step of blocked map) or to reserve the list's full height once there are older rolls. Tested: not caused by the story point pill or the log's position.
- The reroll button on a log card goes log popover, then background page, then dice popover: the background page hands the pool over (or opens the dice popover and keeps the pool until it asks for it) and the dice popover puts it in the tray without throwing it, so the pool can still be changed before rolling. A throw in progress is left alone.
- Every browser keeps its own copy of the log (`src/log/localLog.ts`), saved in `localStorage` under the room's id after every change and read back when the background page starts, so a reload does not empty it. It holds the rolls that person was allowed to see, including their own private rolls, and nothing in it is sent to the room. It keeps the newest 50 rolls and drops rolls older than 14 days. What is read back goes through the same checks as a roll message. After a reload the log pops up again if it still has rolls.
- There are two kinds of roll, public and private. The eye switch makes a roll private, for players and the GM alike. A private roll is sent on its own channel (`PRIVATE_ROLL_CHANNEL`) to the roller's own pages only, so it is in the roller's log and nobody else's. It shows a "Private" tag with a crossed-out eye and a slightly dimmer card. The background page ignores a private roll that did not come from its own connection. Owlbear cannot send a message to one chosen player, so this hides rolls in the interface, not from someone who digs through the browser tools. There are no blind GM rolls on purpose.
- Clear log first asks "Clear the roll log?" ("This will remove all the rolls from your log. Once they're cleared, you can't get them back.") in an Owlbear modal (`src/clearConfirm/`, opened by `openClearConfirmation`). Cancel, Escape or a click on the backdrop close it without clearing; only its red Clear log button sends the clear message. Cancel has the focus, so Enter is safe. A modal has a fixed size (320 x 190), so the text must stay short. Not yet checked on phones.
- Clear log empties this player's own log and its saved copy in the browser (`localStorage`), so a reload does not bring the rolls back, and closes the log popover. Private rolls are cleared with the rest. Rolls older than 14 days expire by themselves. If rolls are still saved after a reload, the log comes back on screen.
- Not built, on purpose for now: catching up from the other players when someone joins late or reconnects. A late joiner starts with an empty log and sees new rolls only. Players can join a room when the GM is away, so nothing relies on a GM being online. If the gaps turn out to matter, catching up can be added without changing the roll format.
- Cards from a GM carry a "GM" tag. The background page works out the roller's role from the connection Owlbear says a message came from; a message cannot claim it (`readRollMessage` always starts with both flags false).
- The log always shows the real roller, marked "rolled by GM" when the GM rolls for someone.
- Players can roll as their own tokens only. All rolls are logged.

### Tooltips

- Tooltips look like Owlbear's own (measured from a screenshot of its "Scene Controls" tooltip: a fully rounded label, white 11px medium text on `rgba(97, 97, 97, 0.92)`, the same in the light and dark themes). One `TooltipLayer` per page (`src/ui/TooltipLayer.tsx`) draws them for every element that has a `title`, so nothing is wrapped. While the pointer is over an element its `title` is set aside so the browser's own tooltip does not show, and it goes back on leaving, so a screen reader still reads it. Keyboard focus shows them too. Touch screens get none, since they cannot hover.
- The dice page, the roll log and the story point settings window use it. The story point pill has none: its popover is only 40px tall and a tooltip cannot be drawn outside its popover, and making the popover taller while a tooltip showed made Owlbear redraw it, which showed as a blink on hover. Its buttons keep their labels for screen readers. The settings window has them, since it is big enough to hold them. If they are wanted on the pill later, the way to try is a small popover of its own for the tooltip, so the pill itself never changes size. The big tray button has no tooltip on purpose, since it covers the whole tray and the Roll button already says "Hold to throw harder".
- A roll card's time shows the exact time on hover, with the date added for a roll from an earlier day (the log keeps rolls for 14 days, so no year is needed).

### Story points

- One pool of two-sided tokens for the whole table: light tokens for the players and dark tokens for the GM. Spending a token flips it to the other side, so pressing the other side undoes it. The two sides are drawn side by side, each with its coin before its count. The coins have fixed colors, a pale coin with a sun and a near-black coin with a crescent moon, 22px wide. The colors are fixed because a ring and a disc in the text color looked reversed (the "dark" disc showed up white on Owlbear's dark theme, and swapped again on its light theme). Plain discs looked too much like the pips on the light and dark die, and a milled edge or inner ring turned to mush at pill size, so the marks are bold. They are our own simple drawings, and the pill says "Players" and "GM" in its labels for screen readers, so one pool serves Genesys and tables that use light and dark points without naming any game.
- The pool is two numbers (0 to 99) in the room's metadata (`STORY_POINTS_METADATA_KEY`), so it is the same for everyone, survives reloads and is there for late joiners. Metadata is shared with every extension in the room (16 kB in all), and anyone can write to it, so values are checked when read (`readStoryPointPool`). Changes are applied to the pool saved in the room (not to what the page showed) and saved one after another, so quick taps do not overwrite each other. If a save fails, the pill shows a small "!" and the console has the reason. Whether players are allowed to write room metadata is not documented, so test it with a player (if they cannot, spending would need to go through a message that the GM's page saves).
- The pill is its own popover (`pool.html`, `src/storyPoints/StoryPointsApp.tsx`) in the bottom right corner, opened by the background page at start, so it is there even before the first roll. It is horizontal and takes the place where the log's buttons used to be; the log sits above it (its bottom margin is the pill's margin plus the pill's height, so moving the pill moves the log). The pill's right edge lines up with the log's buttons. It was first at the top right, left of the round collapse button, and then upright on the right edge beside Owlbear's toolbar, but on a narrow window both ran into panels that Owlbear's top bar opens, and an extension cannot draw its popover under another panel (the SDK has no stacking option, only position, size, `hidePaper`, `disableClickAway` and `marginThreshold`). The bottom right had been dropped once before, because the bottom toolbar stretches across a narrow window and the scale button moves, which may still crowd the pill and the log on a very narrow window: still to check on phones and tablets. Owlbear does not say where its buttons are, so the position is an estimate in `src/storyPoints/poolPopovers.ts` to tune by eye. Owlbear places a popover at a fixed spot when it opens and has no event for a resized window (opening the browser's developer tools narrows it, and Owlbear's buttons move left while the popover stays), so the background page checks the window size twice a second (`src/owlbear/watchViewportSize.ts`) and, once a new size has held for two checks, closes and reopens the pill and the log in their corners. The pill is drawn like Owlbear's own toolbars (measured from screenshots: the theme's background color with a 5% layer over it, see-through, which comes to `#2a2d3a` on the dark theme), not in the theme's darker "paper" color. Owlbear also blurs what is behind its panels, which a popover cannot do, so the pill is 85% opaque. Pressing a side spends one token there. A side with none is dimmed and does nothing.
- Only the GM sees three dots at the end of the pill. They open the settings window (`pool-settings.html`) just above it, lined up with the pill's right edge (it may cover the log while it is open), on Owlbear's own panel, closed by a click anywhere else. It sets each side's count with minus and plus buttons and has "Reset both to 0". Showing the dots only to the GM is not protection, since anyone can write room metadata.
- Not built on purpose: a GM-only switch for who may spend, free text names for the sides, rolling the starting pool with a Force die, and a log entry for each spend.

### Sound

- Recorded dice, wood, leather and shake sounds: the "medium" set from Owlbear Rodeo's dice roller (https://github.com/owlbear-rodeo/dice, GPL-3.0; it does not say who made the recordings originally). Generated sounds play until the recordings load. A sound on/off toggle is in the sidebar.

## Not in version 1

Saved pools, probability preview, character sheets, token conditions.

Initiative tracker: planned as a separate extension, not part of this one. It works with the
tokens on the map (adding a token to the order from its context menu), not with dice, and it
needs none of the 3D engine, which makes up most of this extension's size. Genesys initiative
uses turn slots marked PC or NPC that characters fill as they act, instead of a number for each
character (TO CHECK against the rulebook). Before building it, try the existing initiative trackers
(the official one and the community ones) with a Genesys example, because one of them may already
be enough. A link from a roll to a slot would work through our roll channel, which any extension
in the room can listen to, but that ties the tracker to our message format, so it is left for later.

Also left out on purpose:

- A roll label (such as "Ranged (Light)") typed before each roll. Typing before every roll is slow, especially on a phone, and table talk already gives the context. It makes sense together with a character sheet extension, where tapping a skill could load the pool and its label in one tap. If it comes back, it would be a single muted line under the card header, shown only on cards that have one.
- Showing other players the dice tumbling live (a replay window like the original Owlbear dice). It would need identical physics on every computer, a second 3D popover and placement handling, and it adds atmosphere but no information, since the log already shows every roll at once.

## Devices

Desktop first, phones usable (touch-friendly hold to roll; no 2D fallback yet).

## Technology

TypeScript (strict), React, Vite, Three.js (react-three-fiber), Rapier physics,
Owlbear Rodeo SDK, Vitest for tests, ESLint and Prettier.
Static hosting (free tier). License: GPL-3.0 (changed from MIT because the project is now based on Owlbear's GPL-3.0 dice roller).

## Code standards

- Variable and function names are plain, full words (`netSuccessCount`, not `ns`).
- Every file starts with a short header saying what it is for.
- Every function has a plain-language comment, with the game rule noted where it matters.
- Linting and formatting run before every commit (`npm run check`: type check, ESLint, Prettier, tests). ESLint uses the type-aware rules, which catch a promise nobody waits for or a needless type assertion, and it keeps comments to 100 columns like the code, since Prettier does not wrap them. No one-letter names except x, y and z.
- Styles sit next to the part they style (`src/ui/*.css`, `src/log/*.css`). The dice page's files are listed in `src/App.css` in the order they load, which matters where two rules are equally specific.
- The background page (`src/background/main.ts`) only wires listeners together. Where the log popover sits is in `logPopover.ts`, and who sent a message is in `senders.ts`.
- Dice logic is separate from rendering and from Owlbear integration, and has tests,
  including a statistical test that each die lands on every face with the right odds.
- Our own die faces and icons. Do not use Fantasy Flight artwork or logos.

## Known follow-ups (found while building the 3D dice)

- The 3D part is large (about 950 kB compressed for the tray, plus about 190 kB for the die
  faces), mostly three.js and the physics engine. It is loaded when the dice page opens
  (`React.lazy` in `src/App.tsx`, and the die icons in `src/ui/useDieIcons.ts`), so the dice bar
  and the rest of the page appear first, and the log, pool and background pages never load it.
  Loading it only when the first roll starts, or trimming three.js, would shrink it further.
- If the browser has no WebGL 2 (`src/dice3d/webGlSupport.ts`), or the tray crashes or fails to
  load, the page says so in the tray and rolls without it: every die lands on a random face
  (`src/dice/rollPoolAtRandom.ts`) and the result is logged and shared like any other. Every
  page is wrapped in an error boundary (`src/ui/ErrorBoundary.tsx`) that shows a short message
  with a Reload button instead of a blank window. Whether the official Owlbear dice do the same is unknown.
- A die can occasionally rest leaning against another die. Add a check that flags a
  die that is not lying flat, and offer to re-roll just that die.
- The tray is wide, so on a narrow phone screen the camera needs to pull back.
- Library warnings in the browser console (a deprecated clock in three.js, an old
  initialization style in the physics engine) come from the libraries, not our code.
- Rolls are decided by physics on one computer, and only the result (the faces) is sent
  to the room. Replaying the dice movement for the other players was considered and left
  out (see "Not in version 1").

## Based on Owlbear Rodeo's dice roller (GPL-3.0)

Checked on 29 November 2026 against https://github.com/owlbear-rodeo/dice: the d6, d8 and d12 models, the tray model, its three
textures and the HDR lighting file are byte-for-byte identical to Owlbear's files, and the 13 sounds
are Owlbear's own "medium" files. The throwing numbers (start height, launch speed, spin, the 1 to 10
speed range and half a second of holding per step of speed), the 1/120 physics step, the tray
measurements, the popover width formula and the "at rest" speed of 0.005 all appear in Owlbear's
code. Owlbear does not say who made the sounds, the HDR or the textures originally.
`public/icon.svg` (green, for the store) and `public/icon-toolbar.svg` (white with the star cut out, for the
toolbar button) are our own.

The 3D look comes from Owlbear's repository: the rounded d6, d8 and d12
models, the wooden tray model and its textures, the lighting file, the physics settings for the
tray and dice, and the collision shapes. Our code puts the Genesys symbols on the faces
(`src/dice3d/ThrownDie.tsx`) and keeps the Genesys rules in `src/dice/`.

Not brought over: its other dice shapes and styles, and its own roll history and sync. The roll log, the room sync,
the popovers and the story point pool are our own code. The sound recordings were brought over
(see "Sound").

Known: the page cannot be hosted as a Claude artifact because model (.glb) and lighting (.hdr)
files are not served there. Run it locally with `npm run dev`.

## Sounds, private rolls and settled dice

- Sounds: the recordings from Owlbear's dice roller play once loaded, and sounds made up in code
  (`src/audio/diceSounds.ts`) play until then and if loading fails. Who made the recordings
  originally is not stated by Owlbear (see "Sound" above).
- The eye switch makes rolls private: only you see them, in the tray and in your own log.
- A die is frozen in place once its result is read, so nothing can turn it afterwards.
