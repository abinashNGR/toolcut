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

## Phase 5

The catalog has 200 tools in 12 categories and 30 games. Use the menu to open the dashboard, switch accents or select a category. Preferences, notes, expenses and game records use browser storage on the current device. Local multiplayer shares a screen. Ludo Sprint and Carrom Pocket use simplified rules.

The app manifest and service worker support installation in compatible browsers over HTTPS. After initial installation the app shell, local scripts and game engines are cached. Test the offline fallback on a previously unopened route. Refresh after deployment to pick up a new worker.

The advanced PDF renderer uses PDF.js 4.10.38. English OCR uses Tesseract.js 5.1.1 and the English language data. Portrait segmentation uses MediaPipe Selfie Segmentation 0.1.1675465747. These features fetch scripts and models on demand from jsDelivr and require a connection. Image and document data is processed in the browser. PDF conversion to DOCX and XLSX extracts selectable text and does not recover original page design. Compression flattens pages, and visual signatures do not provide cryptographic signing.

Review generated Salesforce code against your object model and test it in a sandbox. The site does not connect to an org. Generated samples cannot infer picklist restrictions or business validations.

### Additional checks

Run `python tests/links.py`, `python tests/documents.py` and `python tests/phase5.py` in addition to the three suites above. The document suite defaults to live dependency downloads. For isolated test runs set NPM_MIRROR to a directory with the same package/version paths as jsDelivr. Use a Chromium build with WebGL and install the DejaVu fonts for the OCR fixture.

The regression workflow runs alongside GitHub Pages on pushes, pull requests and manual runs. It reports failures. It is not a production deployment gate.
