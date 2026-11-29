# Narrative Dice for Owlbear Rodeo

A 3D narrative dice roller, shared roll log and story point pool for
[Owlbear Rodeo](https://owlbear.rodeo). Unofficial, made for Genesys-compatible games.
Not affiliated with Fantasy Flight Games or Edge Studio. The dice symbols are original drawings.
The 3D dice, tray, lighting and sounds come from Owlbear Rodeo's open-source dice roller (see License and credits below).

**Status: early development.** The dice rules, the 3D dice page, the shared roll log and the story point pool work.
An initiative tracker is not part of this extension. It is meant to be a separate one, since it works
with the tokens on the map and not with dice. See [DESIGN.md](DESIGN.md) for the plan.

## Running it

You need Node.js 22.13 or newer. If you use nvm, run `nvm use` in the project folder (it reads `.nvmrc`).

```bash
npm install        # install dependencies
npm run dev        # start the development server
npm run check      # typecheck, lint, formatting check and tests, all in one
```

Other commands: `npm test` (tests only), `npm run format` (tidy all files), `npm run build`.

## Trying it in Owlbear Rodeo

1. Run `npm run dev` and note the address it prints (for example `http://localhost:5173`).
2. In Owlbear Rodeo, open your profile menu, choose **Add Extension**, and paste
   `http://localhost:5173/manifest.json`.
3. Open the Narrative Dice button in the toolbar. Rolls are sent to everyone in the room and
   appear in the roll log, which each browser keeps across reloads. Private rolls (the eye switch) are only in your own log.

Outside Owlbear the page still works on its own for rolling dice. Rolls are only shared (and logged) inside Owlbear, by a background page that Owlbear keeps loaded while the room is open.

## Deploying it (Cloudflare Pages)

The build output is plain static files, so any static host works. On Cloudflare Pages:

1. Connect the repository, with the build command `npm run build` and the output folder `dist`.
2. Set the Node version to 22.13 or newer (Pages reads `.nvmrc`).
3. In Owlbear Rodeo, add the extension with the address `https://<your-site>/manifest.json`.

`public/_headers` is copied into the build. It lets Owlbear Rodeo load the files from your site (without it Owlbear cannot reach the extension) and lets browsers keep the hashed files in `/assets` for a long time.

## How to change things

All the dice rules live in `src/dice/`, and the 3D parts live in `src/dice3d/`. Each file has a
comment at the top saying what it is for.

| I want to...                                     | Edit this file                                       |
| ------------------------------------------------ | ---------------------------------------------------- |
| Change the symbols on a die face                 | `dieFaces.ts`                                        |
| Change how successes, advantages etc. cancel out | `summarizeRoll.ts`                                   |
| Change the sounds                                | `diceSounds.ts`, `impactSounds.ts`, `assets/sounds/` |
| Change how hard and how far dice are thrown      | `diceThrow.ts`, `charge.ts`                          |
| Change what is sent between players              | `owlbear/rollMessage.ts`                             |
| Move the story point pill                        | `storyPoints/poolPopovers.ts`                        |
| Move the roll log                                | `background/logPopover.ts`                           |
| Change how the dice page looks                   | `App.css` and the files it lists                     |
| Add or rename a kind of die                      | `dieTypes.ts`, then `dieFaces.ts`                    |

Every file has a matching `.test.ts` next to it. After a change, run `npm test`. If a test
fails, either you broke something or the test describes the old rule and needs updating.

## Code style

- Names are plain words (`netSuccessCount`, not `ns`).
- Every file and function has a comment in plain language.
- Prettier formats the code and ESLint checks it. Run `npm run check` before committing.

## License

GPL-3.0. See [LICENSE](LICENSE).

This project is based on the open-source [Owlbear Rodeo dice roller](https://github.com/owlbear-rodeo/dice)
(GPL-3.0, copyright 2023 Owlbear Rodeo). The 3D dice models, tray, textures, lighting and sounds
are Owlbear's files, and the throwing physics is adapted from their code, here for the Genesys
narrative dice. Changes are listed in the git history.

## Sound credits

The dice impact sounds (dice, wood and leather) and the dice shake sound in `src/assets/sounds/`
are the "medium" recordings from the [Owlbear Rodeo dice roller](https://github.com/owlbear-rodeo/dice), used under its GPL-3.0
license. It does not say who made them. If you
know where they originally came from, please tell us so this credit can be made exact.
The generated sounds in `src/audio/diceSounds.ts` play while the recordings load.

## Font credits

The whole extension uses the Roboto font (the same one Owlbear Rodeo uses), through the
[`@fontsource/roboto`](https://fontsource.org/fonts/roboto) package. The font is licensed under the SIL Open Font License 1.1.
