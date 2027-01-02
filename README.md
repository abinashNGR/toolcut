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

## Using ToolCut

The catalog has 300 tools and 32 games. Use the menu to open the dashboard, switch accents or select a category. Preferences, notes, expenses and game records use browser storage on the current device. Local multiplayer shares a screen. Ludo Sprint uses simplified rules.

The app manifest and service worker support installation in compatible browsers over HTTPS. After initial installation the app shell, local scripts and game engines are cached. Test the offline fallback on a previously unopened route. Refresh after deployment to pick up a new worker.

The advanced PDF renderer uses PDF.js 4.10.38. English OCR uses Tesseract.js 5.1.1 and the English language data. Portrait segmentation uses MediaPipe Selfie Segmentation 0.1.1675465747. These features fetch scripts and models on demand from jsDelivr and require a connection. Image and document data is processed in the browser. PDF conversion to DOCX and XLSX extracts selectable text and does not recover original page design. Compression flattens pages, and visual signatures do not provide cryptographic signing.

Review generated Salesforce code against your object model and test it in a sandbox. The site does not connect to an org. Generated samples cannot infer picklist restrictions or business validations.

### Additional checks

Run `node --test tests/generators.mjs`, `python tests/links.py`, `python tests/documents.py` and `python tests/phase5.py` in addition to the three suites above. The document suite defaults to live dependency downloads. For isolated test runs set NPM_MIRROR to a directory with the same package/version paths as jsDelivr. Use a Chromium build with WebGL and install the DejaVu fonts for the OCR fixture.

The regression workflow runs alongside GitHub Pages on pushes, pull requests and manual runs. It reports failures. It is not a production deployment gate.

## Feature modules and releases

The build generates catalog.js from the feature modules. Each item page imports its own module. The service worker separately caches those modules for offline access. Add a module to the units list in build.mjs when introducing a new feature group. Update the expected catalog totals in tests/regression.py when intentionally changing the catalog.

Open /toolcut/salesforce/ for the Salesforce workspace. In supported text tools, Ctrl+Enter or Command+Enter runs the primary action. Renamed Apex properties need manual JSON key mapping. Chess and Tic-Tac-Toe offer an optional computer opponent. File cancellation dismisses the operation and discards late results. An in-progress browser codec may still finish in the background.

Use My dashboard to export a private JSON backup or save a device snapshot. Restoring replaces matching keys after confirmation. Clearing site data also clears local snapshots.

Publish from a release branch after the regression workflow has passed for that exact commit. Fast-forward main only if its previous commit is still an ancestor. Check the Pages deployment for the same commit.

## ToolCut 3

Use Image Workflow to rearrange portrait isolation, resize and JPEG compression with drag and drop or the Move up buttons. It processes images sequentially. Use up to 20 photos under 100 MB combined, preferably smaller on phones. PDF slides are raster images. Object Patch copies pixels from another part of the picture. Excel comparison reads cell contents in sheet1.xml and Word comparison reads paragraph text. The CSV editor escapes formula-like output cells.

Media tools use browser codecs and capture APIs. Recording requires user permission and a secure context. WebM trimming and compression run in real time and depend on captureStream support. Re-encoding can increase file size. Additional downloads from jsDelivr include gifenc 1.0.3, PptxGenJS 3.12.0, jsQR 1.4.0 and Papa Parse 5.5.3. These features require a connection. Use the Media category in Chromium for best coverage.

SOQL Playground is a local sample query interpreter. Apex Loop Practice simulates integer operations only. Formula Validator performs basic syntax checks. Review generated templates before use. Calculators use the assumptions on each page, without pulling external rates.

Game records, pins, recent items and boards stay in this browser. The dashboard shows the best scores from the last 200 new arcade rounds. UTC daily streaks count positive scores on the featured game. Use the dashboard for recent history and shortcut settings.

Run python tests/release.py with FFmpeg installed for real file round trips and simulated recording sources. Install Playwright engines with python -m playwright install --with-deps chromium firefox webkit. Run ENGINES=chromium,firefox,webkit python tests/browsers.py for the cross-browser subset. It checks search, visual stability across reloads, basic form labeling, dashboard controls, the new games and the additional planning and developer tools. The full catalog scan and media suites run in Chromium.

## ToolCut 3.2 stability release

Search refreshes after 85 ms and shows up to 24 matches per batch. Enter opens the best match immediately, Down focuses the suggestions and Escape clears the query. The site follows the device's reduced motion setting for interface effects.

Bulk Image Compressor processes up to 100 images and 200 MB combined, one bitmap at a time. It uses a worker for encoding and ZIP creation when supported, with a main-thread fallback. Cancel terminates the compression worker. In other workflows an active codec can finish before processing stops. Previously used versions of selected scripts can be cached for offline use. OCR and portrait models may still need a network connection.

Excel comparison uses the first worksheet file and compares cell types, cached values and formulas separately. It does not recalculate workbooks. Selecting a new CSV clears the old editor, so export edits before changing files. JSON to CSV serializes nested arrays and objects as JSON inside a quoted cell. JPEG exports flatten transparency onto white. Use PNG output by turning off JPEG compression in Image Workflow to keep alpha.

The regression suite includes checks for invalid imports, image transparency, spreadsheet formula comparisons, batch cancellation, parser and calculator edge cases, Salesforce metadata paths, keyboard search, motion preferences and visible control labels.

## Workspace and studios

Open #workspace to use up to eight tools. Ctrl+K or Cmd+K opens the tool picker. Split view can transfer text between tools. Save named collections to reopen tools on this device. File selections and results are temporary. Optional drafts store the first writable text area locally, up to 50,000 characters. Keep drafts disabled for sensitive data. Use Sessions to clear them.

Workflow Builder saves recipes locally. Review steps before running them. Flattening PDFs rasterizes pages and loses forms and searchable text. PDF Desk adds annotations and rotation. Highlights do not redact text. Video Timeline records ranges from one source in real time in browsers supporting WebM and captureStream. Salesforce analysis uses supplied text and metadata, so validate suggestions in your org. The five new educational games support local round resumption.

## Release 5

The catalog now has 300 tools and 32 games. Game callbacks use PlayClock in arena.js. Use its frame, delay, cancel and now methods for gameplay so pausing suspends animation and deadlines together. Escape toggles pause. Hiding the tab pauses play. Per-game Start / Pause buttons still control the underlying simulation. Play streaks use UTC days and follow the activity history preference.

Dashboard widgets and pinned shortcuts support drag ordering and keyboard-accessible arrows. Backup includes workspace collections, workflow recipes and activity preferences. Exported backups can contain personal data. Draft text and file contents are excluded. The homepage reads clipboard text only on request.

PDF Desk redaction creates a separate image-only PDF. Verify placement and coverage before sharing. Highlights are translucent. Typed signature stamps are visual only. Scanning in Layered Image Editor uses a worker with OffscreenCanvas. Spreadsheet filtering and sorting affect the view only. Governor analysis counts likely code sites and cannot predict runtime limits. Validate generated code and metadata changes in a test org.

Regression checks include all route loads, pause controls, selected gameplay and export paths, restore, offline use and browser interactions. Real-device performance and every possible input are outside automated coverage.

## Release 6

Open #studio/JSON for the developer studios, #studio/Salesforce for the metadata and code helpers, or #studio/PDF, #studio/Image and #studio/Signature for file editing. These share one lazily loaded navigation area and leave all 332 catalog URLs intact. API requests go to the URL you enter and require HTTPS and compatible CORS settings. Use test credentials. SQL runs in a disposable worker using SQLite loaded from a pinned CDN version. Code preview runs in a sandboxed iframe. Only run code you trust. Git history is simulated and Salesforce analysis is heuristic.

The dashboard controls appearance, navigation language, widget sizing and optional file-name history. File contents are excluded. Projects keep tab lists when history is enabled. Drafts are per-project with a shared opt-in. Turning draft saving off removes drafts for all projects. Collections are shared. Project data, draft text, Sudoku progress and recent file names stay local and are outside preference backups.

Chess clocks start after the first move. Hard Snake adds obstacles and every fourth fruit slows play temporarily. Brick Breaker has five stages, multiball and a temporary shield every eight bricks. Circuit 3D has a three-second boost. Sudoku automatically saves the current board and pencil notes on this device.

### Audit scope

The regression checks cover all routes and labels, the 26 calculator entries with known answers, selected construction estimates, workflow fixtures and game interactions. They also check repeated navigation for orphaned workers and frames. They do not prove numerical accuracy for every possible input, absence of heap leaks, or physical device frame rates. Related tools such as PDF Desk and PDF Studio share a file type but handle different operations. Existing URLs are preserved.

## Catalog audit and layout refresh

The catalog contains 300 tools and 32 games. Tiles and List share a saved preference across categories, search and favorites. Catalog sorting offers default order, ascending and descending names, and favorites first. Search keeps relevance ranking. Compact mode hides descriptions. Long catalogs defer offscreen layout in supporting browsers. Sorting reorders existing elements.

The audit found a fixed seven-game daily rotation in the home and dashboard paths. Both now use the current challenge pool. On startup, saved pins, recent items, visits, scores and leaderboard entries are checked against the current catalog. Old backups can still restore valid visit counts after games leave the catalog.

The PDF Organizer, PDF Desk and PDF Studio overlap in page operations. JSON Formatter and JSON Studio both reformat JSON. Keep the existing URLs and consider linking related tools directly before consolidating them. Regression checks cover route availability, control labels, selected end-to-end flows and all calculator examples. They cannot establish correctness for every file, calculation or game state.

## Studio and arcade updates

Ctrl+K or Cmd+K opens the site switcher with the default shortcut. In Workspace it opens the tab picker. On mobile, Find is available on catalog pages. On the dashboard, turn both layout buttons off for the standard spacing. Favorites can be ordered by dragging or using the arrow buttons under Reorder favorites.

The API studio keeps up to 20 requests in memory until you leave. Each entry retains the entire URL and body plus Accept and Content-Type. Do not put credentials in URLs or bodies. Authorization headers and the separate bearer field are excluded. SQL history also lasts only for the current studio. Each run starts with a new database. CSV exports the last nonempty result, capped at 500 rows, with a leading apostrophe for formula-like strings. The JSON and XML trees preview the first 500 nodes. JSON edits use JSON syntax, including quotes for strings.

Connect Four saves unfinished rounds locally. Restart clears the current round. Select a computer opponent before the first move. The adaptive option in Snake and Brick Breaker gradually increases speed with score. Bronze, silver and gold start at 3, 8 and 15 fruit or 10, 40 and 80 bricks respectively. Previously cached optional dependencies survive upgrades only when their exact pinned URL remains in use.

## ToolCut 9

[Coverage inventory](COVERAGE.md) lists every route and its test references. The regression job also logs local navigation timing and checks initialized controls, calculator defaults, missing inputs, selected file contents, game interactions and browser layouts. Local timings depend on runner load.

- In Compare Excel, use Explore a workbook for a single XLSX. Choose an internal sheet filename to inspect and filter cell values or formulas. This does not recalculate a workbook. The comparison action still compares the first worksheet of each file.
- PDF Studio cropping changes the visible page boundary. Content outside the boundary remains in the file. PDF Desk freehand strokes flatten the document during export. Save a separate copy to retain interactive fields.
- Invoice settings are stored only when requested. Company, rates and template are saved locally and included in backups. Select a logo again for each session. The invoice logo appears in the PDF.
- LWC Starter previews text substitutions with a sample record ID. It does not run an LWC engine or connect to an org. Dependency analysis is heuristic. Review generated source, metadata, and references in a Salesforce development environment.
- The desktop split workspace has a 30–70% divider control. Smaller displays retain stacked panels.

## ToolCut 10

Quick preview suggests tools for text and common file extensions. Choose a suggestion to open the original input in a temporary workspace tab. The input is not placed in a URL or automatically stored as a workspace draft. File types are suggestions and each tool still validates its input. SQL opens in the local sandbox without running automatically.

PDF Studio supports combining files, page layout changes and a handoff to PDF Desk for annotation and signature stamps. Keep originals, as rebuilding pages may discard forms, bookmarks and signatures. Layered Image Editor saves the chosen crop without cutting the working layers. Rich Text Editor uses the browser print dialog for PDF. Spreadsheet Studio supports ten independent sheets per session, with charts and CSV exports for the active sheet. Export before leaving.

Audio Cutter supports waveform selection and volume adjustment. Video Timeline combines selected source ranges with per-clip captions and records WebM in real time. Keep the tab visible. Browser audio, playback and recording support vary.

Expert is a new Tic-Tac-Toe opponent. Five quest games offer date-based challenges with separate local progress. The challenge uses the UTC calendar day when the game opens.

## ToolCut 11

- Enable desktop tool previews on the dashboard. Hover or focus a tool link for 550 ms at widths of 960 px or more. Only one live tool loads at a time. Close the preview before leaving any work unsaved. The optional Alt + Shift + letter shortcut opens the workspace from catalog pages. Clear the letter to turn it off.
- Full tool pages with a file input offer local reopening through Saved files on this device. Only Save selected file writes a copy to IndexedDB. The first input's first file is saved, up to 5 MB each and three per tool. Delete copies in the same panel. They are separate from filename history, excluded from backups and accessible to anyone using that browser profile. Clearing site data deletes them.
- In Spreadsheet Studio, select a numeric column and a group column. Pivot table summarizes visible rows with nonempty labels and finite numeric values. The highlight threshold applies to the selected column. STDEV computes sample standard deviation. Formulas use single-column ranges.
- PDF Studio can extract a selection in displayed order. Compare text compares two original PDFs page by page after whitespace normalization and shows the first difference per changed page. It excludes layout, images and OCR. PDF Compressor resolution and JPEG quality are independent. Image-based output loses text selection, links and forms.
- Paddle Duel retains two-player mode by default. Choose a CPU before starting or drag independently on each half of the court. Adaptive speed increases with your score and rally length. Ten returns earn Rally master for that match.

## ToolCut 12

- The catalog has 300 tools and 32 games. Favorite tool categories in Dashboard adds quick links to the home page. The quick switcher also finds studios and categories.
- Workspace restores previous tool tabs when history is enabled and remembers the divider width. Reopen restores a closed tool with any available opt-in draft. Files and unsaved results cannot be recovered this way. Undo removal restores the most recently removed collection during the same workspace visit. Scratchpad notes and calculations last until leaving the workspace.
- Chess suggestions and the tactical opponent evaluate immediate replies. Review moves leaves live game history untouched and the clock continues. Ludo Sprint starts in local mode. Select Computer before rolling to automate Orange. Snake offers wraparound and gated boards. Sudoku hints correct an error first, then fill a cell with the fewest candidates.
- PDF Studio compares the same original page number in two PDFs side by side. Spreadsheet Studio offers single-column formula examples through browser suggestions and a line chart. In Layered Image Editor choose a photo filter and press Apply. Visual SOQL Builder supports All or Any across filters. Execution Waterfall reports mean and 95th percentile elapsed time by event type, including nested time.

## ToolCut 13

Folders is the default home view. Select a category to see its subfolders and the unique items in that category. A tool may have more than one home, but every link opens its existing URL. Explorer adds an expandable tree. Tiles and List show individual entries. All Tools and Games still have their original routes.

- Choose **＋ New folder** to create a personal folder. Use **•••** on a card, right-click or touch and hold to add a shortcut. Inside a personal folder, move a shortcut by dragging it to another folder or using its menu. Deleting a folder leaves all tools, games and their data intact.
- Use a folder's menu to pin or favorite it. Personal folders also support renaming and color changes. With recent activity enabled, Resume opens the last folder and Most used sorts by visits on this device. Search looks across the catalog and folder names.
- Folder names, colors, item IDs, pins, favorites and layout preferences are stored in the browser and included in preference backups. Personal folders contain shortcuts only. Use Dashboard to export your preferences before clearing browser data.
- Maintain the two-level mapping at the top of `folders.js`. The build checks for missing catalog entries, unknown slugs, duplicates inside a leaf, ambiguous subfolder URLs, and games placed among tools. After changing the mapping, run `node build.mjs` to refresh the offline cache.

## ToolCut 14

The home page brings search, folders and workspace shortcuts together. In Dashboard, choose Full, Subtle or Off for interface motion and Mesh, Soft or Plain for the home background. System reduced-motion preferences take priority. Game mechanics are unchanged.

Continue uses local history. Reopening a tool does not restore uploaded files or temporary results. Press Escape to leave tool focus mode.

## ToolCut 15

Search understands phrases such as “reduce image size” and “join PDF”. With history enabled, opening a search result saves up to five recent queries locally. Focus search to clear them, or disable history on Dashboard. Dashboard accent colors are included in preference backups.

Use the card menu or long press to try a tool, pin it to Home or organize it into a personal folder. Compact and Spacious layouts also adjust folder padding.

After processing, choose Continue to open a compatible Workspace tab. Resize an image then compress it, convert or crop then resize, merge PDFs then compress, extract PDF text then count words, or format a JSON array of records then convert to CSV. Transfers are in memory and require the current tab to stay open. Embedded tools use Workspace’s existing Send result control.

Arcade rounds with difficulty selection show the recent best for that level from the last 200 recorded rounds across games.

## ToolCut 16

- Open Workspace → Folders to filter tools across catalog and personal folders. Resize the sidebar on desktop or press Alt + 1 through Alt + 8 to activate a tab when the browser passes the shortcut through.
- Compatible desktop text editors have a separate input-width control. Dashboard provides tile sizing and a shared accent palette.
- Dashboard → Storage & privacy lists the byte size of recognized JSON entries. It excludes browser caches, snapshots and saved files. Manage saved files from the individual tool. Selected backup and restore use the same validation as full backups. Download logging is optional, records names and request times only, and keeps up to 20 entries.
- History expiry is checked on page load after the selected inactivity interval. Private mode is scoped to a tab. Private writes stay in the current document and are lost on a full navigation or reload. This does not affect browser history, downloaded files or browser caches.
- Flow Map checks connector reachability, Metadata Compare summarizes property changes and Debug Log Analyzer highlights peak reported usage from 80% onward. Review results against your own org.

## ToolCut 17 and future upgrades

[Open the version guide](https://abinashngr.github.io/toolcut/#guide) or use the version link in the footer. See [CHANGELOG.md](CHANGELOG.md) for the generated history. Pre-17 labels reflect selected documented releases, with missing number components shown as zero.

### Publish a new version

1. Create a release branch from the latest main. Prepend an entry to releases.json with five fields in order — version, short heading, list of user-facing changes, release date (YYYY-MM-DD) and increasing integer build number. Prefix change notes with New ·, Improved · or Fixed · to display badges. Include where to find each feature, any migration step and any impact on saved work.
2. Use major.minor.patch. From 17.0.0, choose 17.0.1 for a fix, 17.1.0 for a compatible feature or 18.0.0 for a breaking change. Keep published entries in descending order. The app version and backup schema version are independent.
3. Run `node build.mjs` and commit generated changes including catalog.js, CHANGELOG.md and sw.js. The build checks the release order and refreshes the offline cache fingerprint. Keep release notes out of generated files when editing.
4. Push the branch and verify all regression jobs, including the mobile Lighthouse report and three browser engines. Check the Guide, saved preferences, private mode, offline use and upgrades from the previous build. Test migrations using disposable data.
5. Publish the tested commit, verify the Pages deployment and confirm the version displayed in the footer and guide. If a rollback is needed, revert the release changes together and rerun regression before redeploying.

### Using this release

Customize home supports drag ordering, arrows and section visibility. To open another page by default, set Start page in Dashboard. Explicit links still open their destination. The Files page stages selections temporarily. Choose two images to compare them, or select a batch for ZIP download. A saved copy stays on your device until removed in its original tool. In Workspace, drag a generated download onto a compatible tab or use Send result.

The optional reduced frame rate affects supported canvas games. In Visual SOQL Builder, use nested child relationships only with an API and query context that support them. Debug Log Analyzer groups exact query text, which can include different runtime bind values.

## ToolCut 17.1.0

Open the Guide & updates section above the footer to see the current version, build and date. Expand it to open the searchable guide. The archive lists selected releases and only shows dates where recorded. The release-gate job summarizes CI and fails if any prerequisite fails. Publish only the tested commit after the gate passes.

Workspace → Tab actions manages the active tab. Pinned tabs stay at the front. Reorder by dragging or use Move left and Move right within each group. With activity history on, the layout is saved per project. Reopen up to six recently closed tools during a workspace visit. Duplicates are fresh instances and never write the original draft. File selections and tool results are temporary. Enable text drafts only for non-sensitive content.

Dashboard → Text size and Contrast adjusts reading preferences. PNG resizing and cropping retain transparency by default. Image Converter offers a transparency switch for PNG and WebP.
