# Splicewild for Windows
The same game in its own window, with Electron. Nothing in `js/` knows about it: `build.mjs` copies the game into `app/`, puts three.js, the fonts and the import helpers inside, and `shell/desktop.js` answers when the game asks for a place to save.

- Start it: `cd desktop && npm i && npm start`
- Make both programs, on Windows: `npm run win` gives `out/Splicewild-Setup-*.exe` and `out/Splicewild-Portable-*.exe`. On Linux only the portable one: `npm run app && npx electron-builder --win portable`
- Test: `xvfb-run node test/run.cjs /tmp/pictures`
- Saves: Documents/Splicewild/save.json, and save-before.json beside it. F11 or Alt+Enter is full screen, Ctrl+F12 opens the tools.
- After every merge that should reach players: raise `version` in `package.json` and build again. `build.mjs` stops if the game starts to use something from the internet in a new way.
