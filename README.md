# Narrative Dice for Owlbear Rodeo

A 3D narrative dice roller, shared roll log, initiative tracker and story point pool for
[Owlbear Rodeo](https://owlbear.rodeo). Unofficial, made for Genesys-compatible games.
Not affiliated with Fantasy Flight Games or Edge Studio. The dice symbols are original drawings.
The 3D dice, tray, lighting and sounds come from Savage Worlds Dice (see License and credits below).

**Status: early development.** The dice rules and a standalone 3D dice page work. The roll log,
initiative and Owlbear integration are still to come. See [DESIGN.md](DESIGN.md) for the plan.

## Running it

You need Node.js 20 or newer.

```bash
npm install        # install dependencies
npm run dev        # start the development server
npm run check      # typecheck, lint, formatting check and tests, all in one
```

Other commands: `npm test` (tests only), `npm run format` (tidy all files), `npm run build`.

## How to change things

All the dice rules live in `src/dice/`, and the 3D parts live in `src/dice3d/`. Each file has a
comment at the top saying what it is for.

| I want to...                                     | Edit this file                    |
| ------------------------------------------------ | --------------------------------- |
| Change the symbols on a die face                 | `dieFaces.ts`                     |
| Change how successes, advantages etc. cancel out | `summarizeRoll.ts`                |
| Change the upgrade and downgrade rules           | `adjustPool.ts`                   |
| Change the sounds                                | `diceSounds.ts`, `assets/sounds/` |
| Change how hard and how far dice are thrown      | `diceThrow.ts`, `charge.ts`       |
| Add or rename a kind of die                      | `dieTypes.ts`, then `dieFaces.ts` |

Every file has a matching `.test.ts` next to it. After a change, run `npm test`. If a test
fails, either you broke something or the test describes the old rule and needs updating.

## Code style

- Names are plain words (`netSuccessCount`, not `ns`).
- Every file and function has a comment in plain language.
- Prettier formats the code and ESLint checks it. Run `npm run check` before committing.

## License

GPL-3.0. See [LICENSE](LICENSE).

This project is based on [Savage Worlds Dice](https://github.com/ervwalter/swade-dice)
by ervwalter (GPL-3.0). Its 3D dice models, tray, lighting, throwing physics and sounds are
adapted here for the Genesys narrative dice. Changes are listed in the git history.

## Sound credits

The dice impact sounds (dice, wood and leather) and the dice shake sound in `src/assets/sounds/`
are the recordings from [Savage Worlds Dice](https://github.com/ervwalter/swade-dice) by Erv Walter,
used under that project's GPL-3.0 license. If you know where those recordings originally came
from, please tell us so this credit can be made exact.
The generated sounds in `src/audio/diceSounds.ts` play while the recordings load.
