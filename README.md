# ToolCut

ToolCut is a browser-based collection of utilities and games hosted at https://abinashngr.github.io/toolcut/. It uses plain JavaScript, CSS and HTML. PDF and QR dependencies are served locally from vendor.

## Local development

Run `node build.mjs` in the project root with Node.js 22 or later. This generates the per-item HTML, the directory and the sitemap from the registered catalog and index.html. Commit the generated files alongside the sources. GitHub Pages serves the repository root.

Serve the parent of the toolcut folder with `python -m http.server 8080` and open http://localhost:8080/toolcut/. Use HTTP so that directory links behave as they do on Pages.

## Add a tool

Register a name, category, description and initializer with add() in collection.js. Keep names unique and URL-safe. The initializer can use setup() for controls and show() for text output. Use cleanup for intervals, listeners or object URLs. Add games in games.js with their own preview artwork.

Rerun the build after changing names, metadata or the HTML shell. When renaming a tool, preserve links from previous URLs. Check the new page directly, through search and through the category filters. Check phone and desktop widths, keyboard access and dark mode. Test the output with valid input and an invalid or empty value.

## Regression checks

Install the Python packages playwright, Pillow and PyMuPDF in a development environment and run `python -m playwright install chromium`. To use a local Chromium executable instead, set the CHROMIUM environment variable to its path. Run from the project root.

```sh
node build.mjs
python tests/regression.py
python tests/media.py
python tests/interactions.py
```

The scripts use a temporary loopback HTTP server and a clean Chromium profile. Regression checks cover direct routes, canonical links, sitemap entries, mobile overflow and representative results. Media checks generate temporary PDF and image fixtures, exercise each tool in those categories and reopen downloads. Interaction checks cover selected calculations, conversions, preferences and game controls. These checks do not cover every combination of inputs, device or browser.

Two-player games share one device. Skyway 3D and Tower Flip 3D project 3D geometry onto the canvas. PDF page copies are designed for ordinary documents. Keep originals when working with forms and digital signatures.
