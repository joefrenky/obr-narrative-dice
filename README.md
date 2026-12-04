# Narrative 3D Dice Roller for Owlbear Rodeo

Bring custom narrative dice pools straight to your Owlbear Rodeo games! Built specifically for narrative tabletop systems like **Genesys** and **Star Wars: Edge of the Empire / Age of Rebellion / Force and Destiny**, this extension gives you physical 3D rolling, automatic cancellation, shared roll history, and a dedicated Destiny/Story point pool right inside your virtual tabletop.

Built on the open-source physics engine of Owlbear Rodeo's native 3D dice roller, it feels natural, keeps everyone on the same page, and eliminates the need for separate Discord dice bots or web tabs.

---

## Key Features

- **Physically Simulated 3D Dice**: Real-time 3D physics rolls powered directly inside Owlbear Rodeo.
- **Universal Custom Symbols**: Clean, high-contrast custom symbols mapped 1:1 to narrative dice mechanics. The symbols were drawn for this project instead of copied from any publisher's artwork, so the same dice are meant to work for both Genesys and Star Wars RPG games without using official artwork.
- **Instant Result Cancellation**: Automatically evaluates and calculates net Successes vs. Failures, Advantage vs. Threat, Triumphs, Despairs, and Light/Dark Force pips.
- **Granular Breakdown**: Click any result to view a complete breakdown showing every single die and modifier rolled.
- **Difficulty Presets**: Add standard difficulty dice (Simple, Easy, Average, Hard, Daunting, Formidable) with a single click.
- **Modifier Symbols**: Add flat static symbols (Success, Advantage, Threat, Failure, Triumph, Despair, Light/Dark) directly into the pool.
- **Roll Log & History**: Roll cards from every player at the table, complete with player badges, raw dice faces, timestamps, and expandable details. Each browser keeps its own copy of the log for 14 days, so a reload does not empty it.
- **Private GM/Player Rolls**: Toggle private rolling to keep secret skill checks, adversary rolls, or stealth checks hidden from everyone else's log.
- **Story / Destiny Point Tracker**: A persistent pool tracker to flip Destiny or Story Points back and forth between Players and GM with a click.
- **GM Pool Configuration**: Built-in controls for the GM to add or remove points on either side, or reset both pools to 0 at session start.

---

## Installation & Activation

Installing the extension into Owlbear Rodeo takes under a minute using custom manifest installation:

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

### 1. Opening the Tray & Building Your Pool

Click the custom star-die icon on your top action bar to toggle the 3D dice tray.

![Dice Roller Icon](docs/images/dice-roller-icon.png)

Inside the tray sidebar:

- **Left-Click** any die or symbol to add it to your rolling pool.
- **Right-Click** any die or symbol to remove one instance from the pool.
- **Clear Pool**: Click the **X** button at the top to clear the entire tray.
- **Difficulty Presets**: Click any purple preset icon along the top to immediately populate 0 to 5 Difficulty dice.

![Dice Roller Interface](docs/images/dice-roller.jpg)

**Numbered Guide:**

1. **Dice Selector**: Proficiency, Ability, Boost, Challenge, Difficulty, Setback, and Force dice.
2. **Difficulty Presets**: Quick-select 0 to 5 Difficulty dice in one click.
3. **Static Modifiers**: Flat narrative symbols that factor into the net result.
4. **Roll Trigger**: Click the arrow to roll your 3D pool. Or press and hold it to shake the dice, and let go to throw them. The longer you hold, the harder the throw.

---

### 2. Rolling Controls & Private Mode

At the bottom of the tray sidebar, you have toggles for roll visibility and roll sound:

![Dice Roller Controls](docs/images/dice-roller-controls.jpg)

1. **Roll Visibility (Eye Icon)**: Toggle between **Public** (broadcast to table) and **Private** (only you see it, not even the GM).
2. **Sound Effects (Speaker Icon)**: Toggle 3D dice collision audio on or off.

---

### 3. Evaluating Results

Once the dice settle, an overlay displays the final net result:

![Dice Roller Result](docs/images/dice-roller-result.jpg)

1. **Net Result**: Shows the overall outcome (Success or Failure) with the canceled symbol totals under it, for example 2 Success, 1 Threat and 1 Triumph.
2. **Reroll / Roll Again**: Shake and reroll the exact same pool.
3. **Dismiss Overlay**: Close the overlay to clear the tray.

#### Detailed Result Breakdown

Click directly on the net result text banner to open the full breakdown overlay:

![Expanded Result Breakdown](docs/images/dice-roller-result-expanded.jpg)

This lists every die by name and color, alongside the exact face rolled, proving exactly how the canceled result was calculated.

---

### 4. Roll Log & Table Feed

Located in the bottom-right corner of the canvas, the Roll Log records all rolls in chronological order:

![Open Roll Log](docs/images/roll-log-open.png)

1. **Collapse / Expand Toggle**: Minimize the roll log to save screen space.
2. **Clear Log**: Clear your personal roll log feed (does not affect other players).

#### Collapsed State

When collapsed, the log takes up minimal canvas space while keeping the clear button handy:

![Collapsed Roll Log](docs/images/roll-log-closed.jpg)

#### Roll Card Details

Each card displays who rolled, how long ago, what dice were rolled, and the net narrative outcome:

![Roll Log Card](docs/images/roll-log-card.png)

1. **Net Outcome**: Total calculated symbols.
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

Docked in the bottom-right corner of the screen next to the Roll Log, the Story Point panel keeps token tracking effortless without cluttering the map:

![Story Points Panel](docs/images/story-points-pill.png)

**Numbered Guide:**

1. **Light / Dark Pools (Tokens)**: Displays the live tally for Players (Light) and GM (Dark). Clicking a token flips it to the opposing pool in real time.
2. **Settings Menu (`...`)**: Accessible to the GM to add or remove points or reset the pool.

#### GM Pool Configuration

Clicking the `...` menu opens the Story Point settings dialog:

![Story Points Settings](docs/images/story-points-settings.png)

**Numbered Guide:**

1. **Reset both to 0**: Quickly clears all points to start fresh.
2. **Increment / Decrement (`+` / `-`)**: Add or remove individual Player and GM points to match initial session setup or player count changes.

---

## Symbol Legend & Equivalence

To ensure universal compatibility across systems without infringing on trademarks, the extension uses clean geometric symbols:

| Symbol Name   | Genesys Equivalent | Star Wars FFG Equivalent | Effect                                           |
| :------------ | :----------------- | :----------------------- | :----------------------------------------------- |
| **Success**   | Success            | Success                  | Cancels Failure; determines task completion      |
| **Failure**   | Failure            | Failure                  | Cancels Success                                  |
| **Advantage** | Advantage          | Advantage                | Cancels Threat; fuels positive side-effects      |
| **Threat**    | Threat             | Threat                   | Cancels Advantage; triggers complications        |
| **Triumph**   | Triumph            | Triumph                  | Counts as 1 Success + critical/narrative benefit |
| **Despair**   | Despair            | Despair                  | Counts as 1 Failure + catastrophic mishap        |
| **Light Pip** | Story / Player Pip | Light Side Force Pip     | Generates positive/light resource                |
| **Dark Pip**  | Dark / GM Pip      | Dark Side Force Pip      | Generates negative/dark resource                 |

---

## FAQ & Troubleshooting

#### Why don't the dice roll when I only pick symbols?

Because the physics simulation relies on rolling physical 3D dice in the tray, every pool must contain **at least one die**. Static modifiers (like flat Advantage or Success symbols) are added to the roll calculations, but they cannot be rolled alone.

#### Why can't I edit the Story Point total or see the `...` menu?

Only the **Game Master (Room Owner)** can use that menu to add or remove points or reset both pools to zero. Players can still flip points between the two pools during play.

#### Why is a phone or tablet missing rolls or showing the wrong Story Points?

When a phone or tablet goes to sleep, Owlbear Rodeo stops receiving updates in the background. Rolls made in the meantime do not show up in that player's log afterwards, and the Story Point pool can show old numbers. Reload the Owlbear Rodeo page and the pool catches up. Keep the screen awake during a session to avoid it.

#### Does clicking "Clear Log" wipe it for everyone at the table?

No. Clearing the log is **local to your personal screen**. It cleans up your canvas view without removing the roll history for the GM or other players.

#### How do private rolls work?

Click the eye icon at the bottom of the tray to enable Private Mode before rolling. The resulting entry in the Roll Log shows only in your own log. Nobody else sees it, the GM included.

---

## Development & Contributing

Want to contribute, fix a bug, or tweak the 3D physics? Contributions are warmly welcomed!

### Prerequisites

- [Node.js](https://nodejs.org/) 22.13 or newer
- `npm` (it comes with Node.js)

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

## Bug Reports & Feature Requests

Encountered an issue or have an idea to make running games smoother?
Open an issue on the [GitHub Issues](https://github.com/joefrenky/obr-narrative-dice/issues) page with:

- Steps to reproduce
- Owlbear Rodeo version and browser/device info
- Screenshots or console logs if applicable

---

## License & Attribution

- **License**: Released under the [GNU General Public License v3.0 (GPL-3.0)](LICENSE).
- **Attribution**: Based on the open-source [Owlbear Rodeo dice roller](https://github.com/owlbear-rodeo/dice) (GPL-3.0, copyright 2023 Owlbear Rodeo). The 3D dice models, tray, textures, lighting and sounds are Owlbear's files, and the throwing physics is adapted from their code, here for the narrative dice. Changes are listed in the git history.
- **Sounds**: The dice impact sounds (dice, wood and leather) and the dice shake sound in `src/assets/sounds/` are the "medium" recordings from the Owlbear Rodeo dice roller, used under its GPL-3.0 license. It does not say who made them. If you know where they came from, please open an issue so this credit can be made exact.
- **Font**: Roboto, the same font Owlbear Rodeo uses, through the [`@fontsource/roboto`](https://fontsource.org/fonts/roboto) package, under the SIL Open Font License 1.1.
- **Made with AI help**: This extension was built with the help of an AI coding assistant, Claude by Anthropic. The author decided what it should do, tested it, and takes responsibility for it. Commits made with the assistant's help say so in their messages. Owlbear Rodeo's extension store does not accept AI-assisted extensions, which is why this one is installed by link and is not in the store.
- **Disclaimer**: This fan-made extension is independent and not affiliated with, endorsed by, or sponsored by Owlbear Rodeo, Fantasy Flight Games, Edge Studio, or Asmodee.
