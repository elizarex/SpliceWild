# Screens, designed in Subframe

The boss wants every screen designed in Subframe first, then built here: https://app.subframe.com/036220df91f5 (project "Splicewild", canvas "Game screens"). You need the boss's Subframe sign-in for the live file. The pictures in this folder are enough to build from.

| Screen | Picture | Builder | State |
|---|---|---|---|
| Pause, while walking | `pause.webp` | Claude | design, waiting for the boss |
| Pause, in a turn fight | `pause_fight.webp` | Codex, with branch `codex/pause` | design; build the working part now, the look can still change |

## Look
- Black glass and enamel. Use the tokens that are already in `skin.css` (`--k0 --k1 --k2 --steel --red --gold --green --violet --edge --drop`). Do not invent new ones.
- Raised (`--edge`, `--drop`) for what can be pressed. Sunk (`.sk-well`) for bars, wells and locked things.
- One chosen button: red with a gold edge (`#ffd25a`). All others dark steel. A locked button stays visible and says why in a few words.
- Orbitron italic for the screen title only, Chakra Petch for the rest. Nothing under 18 px at 1920 wide; scale the whole menu with the window (at 1280 wide the text wraps if it is not scaled).
- The bottom strip explains the keys of the screen.

## Pause in a turn fight (Classic and Deathblow)
- Esc or P opens it, Esc carries on. Arrow keys or W and S choose, Enter does it. The mouse works too.
- While it is open nothing moves on: no timing ring, no enemy turn, no film, no timer.
- Buttons: Carry on, How to fight, Options, Run for it. Running is locked against a trainer or in a story fight, with "Not from a trainer".
- Right side: who fights whom, whose turn it is, the enemy's name, level, type and health, then your own team with live portraits (`pic(c)`), health bars and who is fighting now.
- It must also open during a move film, or say why not (Dougie's bug from the night shift: the menu was there, but nobody could see it).
