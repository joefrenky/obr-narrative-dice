# Narrative 3D Dice Roller for Owlbear Rodeo

Version 1.0.0

A narrative dice roller for Owlbear Rodeo, made for **Genesys** and **Star Wars: Edge of the Empire / Age of Rebellion / Force and Destiny**. It rolls 3D dice, cancels the symbols for you, keeps a shared roll log, and tracks the Destiny or Story Point pool.

It is based on the open-source 3D dice roller from Owlbear Rodeo, so it rolls and sounds like the built-in one.

---

## Contents

1. [Key Features](#key-features)
2. [Installation & Activation](#installation--activation)
3. [Visual Walkthrough & Usage Guide](#visual-walkthrough--usage-guide)
   - [1. Opening the Tray & Building Your Dice Pool](#1-opening-the-tray--building-your-dice-pool)
   - [2. Rolling Controls & Private Mode](#2-rolling-controls--private-mode)
   - [3. Evaluating Results](#3-evaluating-results)
   - [4. Roll Log & Table Feed](#4-roll-log--table-feed)
   - [5. Story / Destiny Point Tracker](#5-story--destiny-point-tracker)
4. [Symbol Legend & Equivalence](#symbol-legend--equivalence)
5. [FAQ & Troubleshooting](#faq--troubleshooting)
6. [Bug Reports & Feature Requests](#bug-reports--feature-requests)
7. [Development & Contributing](#development--contributing)
8. [License & Attribution](#license--attribution)

---

## Key Features

- **3D dice**: The dice are thrown with physics and roll across the tray in Owlbear Rodeo.
- **Custom symbols**: Each narrative dice result has its own symbol. The symbols were drawn for this project instead of copied from any publisher's artwork, so the same dice are meant to work for both Genesys and Star Wars RPG games without using official artwork.
- **Automatic cancellation**: The net Successes against Failures, Advantage against Threat, Triumphs, Despairs, and Light and Dark pips are worked out for you.
- **Breakdown**: A click on a result shows every die and added symbol that was rolled.
- **Difficulty presets**: One click adds the difficulty dice for Simple, Easy, Average, Hard, Daunting or Formidable.
- **Added symbols**: Single symbols (Success, Advantage, Threat, Failure, Triumph, Despair, Light or Dark) can be put into the dice pool.
- **Roll log**: Every roll at the table gets a card with the player, the dice faces, the time, and details you can open. Each browser keeps its own copy of the log for 14 days, so a reload does not empty it.
- **Private rolls**: A private roll shows only in your own log.
- **Story / Destiny Points**: The Story Point pool stays between sessions, and a click flips a point between the players and the GM.
- **GM controls**: The GM can add or remove points on either side, or reset both sides to 0.

---

## Installation & Activation

Adding the extension takes four steps and uses its manifest link.

### Step 1: Open the Extensions Menu

In the bottom-left corner of your room, click the **Three Dots Menu** (`...`) [1] and select **Extensions** [2].

![Install Step 1](docs/images/install-step-1.png)

### Step 2: Add a Custom Extension

In the Extensions modal, click the **`+` (Add Custom Extension)** button located in the top-right corner next to the search bar.

![Install Step 2](docs/images/install-step-2.png)

### Step 3: Enter the Manifest URL

Paste the manifest URL [1] into the **Install Link** input field:

```text
https://narrative-dice.slatediceaction.com/manifest.json
```

Once the card details load, click **ADD** [2].

![Install Step 3](docs/images/install-step-3.png)

### Step 4: Enable the Extension in Your Room

Make sure the toggle switch on the **Narrative Dice** extension card is turned **ON** (purple).

![Install Step 4](docs/images/install-step-4.png)

Once activated, the custom star-die roller icon will appear in your room's top action bar!

---

## Visual Walkthrough & Usage Guide

### 1. Opening the Tray & Building Your Dice Pool

Click the custom star-die icon on your top action bar to toggle the 3D dice tray.

![Dice Roller Icon](docs/images/dice-roller-icon.png)

Inside the tray sidebar:

- **Left-Click** any die or symbol to add it to your dice pool.
- **Right-Click** any die or symbol to remove one instance from the dice pool.
- **Clear Pool**: Click the **X** button at the top to clear the entire tray.
- **Difficulty Presets**: Click one of the purple presets along the top to set the Difficulty dice: Simple = 0, Easy = 1, Average = 2, Hard = 3, Daunting = 4, Formidable = 5.

![Dice Roller Interface](docs/images/dice-roller.jpg)

**Numbered Guide:**

1. **Dice Selector**: Proficiency, Ability, Boost, Challenge, Difficulty, Setback, and Force dice.
2. **Difficulty Presets**: Quick-select Simple (0) up to Formidable (5) Difficulty dice in one click.
3. **Added Symbols**: Single narrative symbols that count toward the net result.
4. **Roll Trigger**: Click the arrow to roll your dice pool. Or press and hold it to shake the dice, and let go to throw them. The longer you hold, the harder the throw.

---

### 2. Rolling Controls & Private Mode

At the bottom of the tray sidebar, you have toggles for roll visibility and roll sound:

![Dice Roller Controls](docs/images/dice-roller-controls.jpg)

**Numbered Guide:**

1. **Roll Visibility (Eye Icon)**: Toggle between **Public** (open eye, shown to the whole table) and **Private** (closed eye, only you see it, not even the GM).
2. **Sound Effects (Speaker Icon)**: Toggle 3D dice collision audio on or off.

---

### 3. Evaluating Results

Once the dice settle, an overlay displays the final net result:

![Dice Roller Result](docs/images/dice-roller-result.jpg)

**Numbered Guide:**

1. **Net Result**: Shows the overall outcome (Success or Failure) with the canceled symbol totals under it, for example 2 Success, 1 Threat and 1 Triumph.
2. **Reroll / Roll Again**: Shake and reroll the exact same dice pool.
3. **Dismiss Overlay**: Close the overlay to clear the tray.

#### Detailed Result Breakdown

Click directly on the net result text banner to open the full breakdown overlay:

![Expanded Result Breakdown](docs/images/dice-roller-result-expanded.jpg)

This lists every die by name and color, alongside the exact face rolled, proving exactly how the canceled result was calculated.

---

### 4. Roll Log & Table Feed

Located in the bottom-right corner of the canvas, the Roll Log shows every roll at the table, newest first:

![Open Roll Log](docs/images/roll-log-open.png)

**Numbered Guide:**

1. **Collapse / Expand Toggle**: Minimize the roll log to save screen space.
2. **Clear Log**: Clear your personal roll log feed (does not affect other players).

#### Collapsed State

When collapsed, the log takes up minimal canvas space while keeping the clear button handy:

![Collapsed Roll Log](docs/images/roll-log-closed.jpg)

#### Roll Card Details

Each card displays who rolled, how long ago, what dice were rolled, and the net result:

![Roll Log Card](docs/images/roll-log-card.png)

**Numbered Guide:**

1. **Net Result**: The total of the canceled symbols.
2. **Player Identity**: Player name and avatar color badge.
3. **Timestamp & Reroll**: Relative time of roll and a quick-reroll shortcut.

#### Expand Card for Full Breakdown

Clicking any card in the log expands it to inspect the raw roll breakdown at any time:

![Expanded Roll Log Card](docs/images/roll-log-card-expanded.png)

#### Private Rolls in Log

When a roll is made privately, it is tagged with a distinct dashed **Private** badge and shows only in your own log. Nobody else sees it, the GM included:

![Private Roll Card](docs/images/roll-log-card-private.png)

---

### 5. Story / Destiny Point Tracker

Docked in the bottom-right corner of the screen next to the Roll Log, the Story Point panel shows the Story Point pool without taking much room on the map:

![Story Points Panel](docs/images/story-points-pill.png)

**Numbered Guide:**

1. **Light / Dark Tokens**: Displays the live tally for Players (Light) and GM (Dark). Clicking a token flips it to the other side in real time.
2. **Settings Menu (`...`)**: Accessible to the GM to add or remove points or reset the Story Point pool.

#### GM Settings

Clicking the `...` menu opens the Story Point settings dialog:

![Story Points Settings](docs/images/story-points-settings.png)

**Numbered Guide:**

1. **Reset both to 0**: Quickly clears all points to start fresh.
2. **Add / Remove (`+` / `-`)**: Add or remove individual Player and GM points to match initial session setup or player count changes.

---

## Symbol Legend & Equivalence

The extension uses its own simple shapes for the symbols:

|                              Symbol                               | Genesys Equivalent | Star Wars FFG Equivalent | Effect                                           |
| :---------------------------------------------------------------: | :----------------- | :----------------------- | :----------------------------------------------- |
|   <img src="docs/symbols/success.svg" width="28" alt="Success">   | Success            | Success                  | Cancels Failure; determines task completion      |
|   <img src="docs/symbols/failure.svg" width="28" alt="Failure">   | Failure            | Failure                  | Cancels Success                                  |
| <img src="docs/symbols/advantage.svg" width="28" alt="Advantage"> | Advantage          | Advantage                | Cancels Threat; fuels positive side-effects      |
|    <img src="docs/symbols/threat.svg" width="28" alt="Threat">    | Threat             | Threat                   | Cancels Advantage; triggers complications        |
|   <img src="docs/symbols/triumph.svg" width="28" alt="Triumph">   | Triumph            | Triumph                  | Counts as 1 Success + critical/narrative benefit |
|   <img src="docs/symbols/despair.svg" width="28" alt="Despair">   | Despair            | Despair                  | Counts as 1 Failure + catastrophic mishap        |
| <img src="docs/symbols/light-pip.svg" width="28" alt="Light Pip"> | Story / Player Pip | Light Side Force Pip     | Generates positive/light resource                |
|  <img src="docs/symbols/dark-pip.svg" width="28" alt="Dark Pip">  | Dark / GM Pip      | Dark Side Force Pip      | Generates negative/dark resource                 |

---

## FAQ & Troubleshooting

### Why don't the dice roll when I only pick symbols?

Add at least one die. Symbols alone can't be rolled. Added symbols (like a single Advantage or Success) count toward the result once the dice pool has a die in it.

### Why can't I edit the Story Point total or see the `...` menu?

Only the **Game Master (Room Owner)** can use that menu to add or remove points or reset both sides to zero. Players can still flip points between the two sides during play.

### Why is a phone or tablet missing rolls or showing the wrong Story Points?

When a phone or tablet goes to sleep, Owlbear Rodeo stops receiving updates in the background. Rolls made in the meantime do not show up in that player's log afterwards, and the Story Point pool can show old numbers. Reload the Owlbear Rodeo page and the pool catches up. Keep the screen awake during a session to avoid it.

### Does clicking "Clear Log" wipe it for everyone at the table?

No. Clearing the log is **local to your personal screen**. It cleans up your canvas view without removing the roll history for the GM or other players.

### How do private rolls work?

Click the eye icon at the bottom of the tray to enable Private Mode before rolling. The resulting entry in the Roll Log shows only in your own log. Nobody else sees it, the GM included.

---

## Bug Reports & Feature Requests

Encountered an issue or have an idea to make running games smoother?
Open an issue on the [GitHub Issues](https://github.com/joefrenky/obr-narrative-dice/issues) page with:

- Steps to reproduce
- Owlbear Rodeo version and browser/device info
- Screenshots or console logs if applicable

---

## Development & Contributing

Pull requests and bug fixes are welcome.

### Prerequisites

- [Node.js](https://nodejs.org/) 22.13 or newer
- `npm`

### Local Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/joefrenky/obr-narrative-dice.git
   cd obr-narrative-dice
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the local development server:

   ```bash
   npm run dev
   ```

4. Load the local extension in Owlbear Rodeo:
   - In Owlbear Rodeo's Extension settings, add your local dev manifest (typically `http://localhost:5173/manifest.json`).

### Building for Production

To build static production-ready assets:

```bash
npm run build
```

### Checking Your Changes

Run `npm run check` before you open a pull request. It runs the type check, ESLint, the Prettier format check and the tests.

---

## License & Attribution

- **License**: Released under the [GNU General Public License v3.0 (GPL-3.0)](LICENSE).
- **Attribution**: Based on the open-source [Owlbear Rodeo dice roller](https://github.com/owlbear-rodeo/dice) (GPL-3.0, copyright 2023 Owlbear Rodeo). The 3D dice models, tray, textures, lighting and sounds are Owlbear's files, and the throwing physics is adapted from their code, here for the narrative dice.
- **Sounds**: The dice impact sounds and the dice shake sound in `src/assets/sounds/` are the "medium" recordings from the Owlbear Rodeo dice roller, used under its GPL-3.0 license.
- **Font**: Roboto, the same font Owlbear Rodeo uses, through the [`@fontsource/roboto`](https://fontsource.org/fonts/roboto) package, under the SIL Open Font License 1.1.
- **Made with AI help**: This extension was built with the help of an AI coding assistant, Claude by Anthropic. The author decided what it should do, tested it, and takes responsibility for it. Commits made with the assistant's help say so in their messages. Owlbear Rodeo's extension store does not accept AI-assisted extensions, which is why this one is installed by link and is not in the store.
- **Disclaimer**: This fan-made extension is independent and not affiliated with, endorsed by, or sponsored by Owlbear Rodeo, Fantasy Flight Games or Edge Studio.
