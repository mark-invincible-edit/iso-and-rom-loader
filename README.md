# Retro Arcade

A static browser-based retro game library frontend designed for GitHub Pages.

## Run it

1. Extract the ZIP.
2. Open `index.html` in a browser for a quick UI preview.
3. For emulator playback, serve it from a local web server or publish the folder with GitHub Pages. Some browsers restrict emulator features when opened as a `file://` URL.
4. Select **Load game** and choose a game file you are legally entitled to use.

## Emulator integration

The starter uses the EmulatorJS loader from:

`https://cdn.emulatorjs.org/stable/data/loader.js`

It configures the selected core and a local object URL for the chosen file. The exact cores, file formats, firmware requirements, and browser support depend on the EmulatorJS build. The extension-to-core map in `app.js` is intentionally a starting point, not a guarantee that every listed format works.

## Console coverage

- NES, SNES, GBA, N64, PS1: included as initial EmulatorJS core mappings.
- PSP: shown in the library, but PSP playback depends on a compatible EmulatorJS build/core and appropriate game format. This starter does not promise PSP compatibility.
- GameCube and Wii: included as library categories because they cover games such as Pikmin 2 and Super Mario Galaxy. They are **not playable in this starter**. They need a separate Dolphin-based web build or another compatible emulator integration, which is a significantly larger and more demanding task.

## Important notes

- No ROMs, ISOs, BIOS files, or copyrighted game assets are included.
- The example game cards are illustrative UI entries. Clicking one opens the player shell; it does not download or launch that game's data.
- The site does not upload your selected file to a server. The file is read locally by the browser.
- EmulatorJS is loaded from a third-party CDN, so playback requires an internet connection and trusts that CDN. For production, review its licensing, pin a specific release, and consider self-hosting its data files.
- BIOS/firmware requirements vary by system. Obtain firmware only from sources you are legally permitted to use.
- Browser memory limits and device performance can affect N64, PS1, PSP, GameCube, and Wii emulation.

## Publishing on GitHub Pages

Push the contents of this folder to a GitHub repository, then open **Settings → Pages**, select the branch and root folder, and save. GitHub Pages will publish `index.html`.


## Fixes in this revision

- EmulatorJS now runs inside a bounded iframe, isolating its DOM changes from the library page. This prevents the player from stretching the page vertically.
- The player viewport has a fixed responsive height and clips overflow.
- The emulator is configured inside the iframe before `loader.js` is loaded, matching the documented setup pattern.
- PlayStation `.bin` files may require their matching `.cue`; loading the `.cue` is preferable.
- Debug logging is enabled inside the emulator frame. If video is still black while audio plays, check the browser console for WebGL/core errors and verify the game file matches the selected console. N64 graphics compatibility can vary by browser and core.
