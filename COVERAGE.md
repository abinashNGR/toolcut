# ToolCut 11 coverage inventory

Every route gets page initialization, canonical URL, mobile width, visible control label and page error checks. Games also get pause and resume checks. Seeded numeric calculators in daily, extras and desk are checked for numeric results and missing inputs.

The last column lists literal route references in the Python tests. Group tests can exercise tools without naming them individually. A reference alone does not establish correctness for every input. Review the linked implementation and assertions for the actual scope.

Two description pairs match. The voice and screen recorders capture different sources. Design Canvas and Layered Image Editor share rendering code but support different starting workflows. All four URLs are retained.

Regenerate with `python tests/inventory.py` after catalog or test changes.

| Route | Category | Module | Direct references |
|---|---|---|---|
| [Break Even Calculator](tools/break-even-calculator/) | Business | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Customer Acquisition Cost](tools/customer-acquisition-cost/) | Business | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Delivery Note](tools/delivery-note/) | Business | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [Expense Claim](tools/expense-claim/) | Business | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [Expense Tracker](tools/expense-tracker/) | Business | [daily](daily.js) | [phase5.py](tests/phase5.py) |
| [Hourly Rate](tools/hourly-rate/) | Business | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Inventory Reorder Point](tools/inventory-reorder-point/) | Business | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Invoice Generator](tools/invoice-generator/) | Business | [daily](daily.js) | [browsers.py](tests/browsers.py), [phase5.py](tests/phase5.py), [release.py](tests/release.py) |
| [Monthly Runway](tools/monthly-runway/) | Business | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Payment Receipt](tools/payment-receipt/) | Business | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [Project Brief](tools/project-brief/) | Business | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [Project Estimate](tools/project-estimate/) | Business | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Purchase Order](tools/purchase-order/) | Business | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [Quotation Generator](tools/quotation-generator/) | Business | [desk](desk.js) | [interactions.py](tests/interactions.py) |
| [Resume Builder](tools/resume-builder/) | Business | [daily](daily.js) | [browsers.py](tests/browsers.py), [release.py](tests/release.py) |
| [Sales Conversion](tools/sales-conversion/) | Business | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Age Calculator](tools/age-calculator/) | Calculators | [utilities](utilities.js) | [regression.py](tests/regression.py) |
| [Aspect Ratio](tools/aspect-ratio/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Average Speed](tools/average-speed/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [BMI Calculator](tools/bmi-calculator/) | Calculators | [utilities](utilities.js) | [interactions.py](tests/interactions.py), [regression.py](tests/regression.py) |
| [Bill Splitter](tools/bill-splitter/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [CAGR Calculator](tools/cagr-calculator/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Circle Calculator](tools/circle-calculator/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Compound Interest](tools/compound-interest/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Discount Calculator](tools/discount-calculator/) | Calculators | [utilities](utilities.js) | [interactions.py](tests/interactions.py), [regression.py](tests/regression.py) |
| [Download Time](tools/download-time/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [EMI Calculator](tools/emi-calculator/) | Calculators | [utilities](utilities.js) | [interactions.py](tests/interactions.py), [regression.py](tests/regression.py) |
| [Electricity Cost](tools/electricity-cost/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Flooring Calculator](tools/flooring-calculator/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Fuel Cost](tools/fuel-cost/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [GCD and LCM](tools/gcd-and-lcm/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [GST Calculator](tools/gst-calculator/) | Calculators | [utilities](utilities.js) | [interactions.py](tests/interactions.py), [regression.py](tests/regression.py) |
| [Percentage Calculator](tools/percentage-calculator/) | Calculators | [basic](basic.js) | [interactions.py](tests/interactions.py), [regression.py](tests/regression.py) |
| [Percentage Change](tools/percentage-change/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Profit Margin](tools/profit-margin/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Running Pace](tools/running-pace/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [SIP Calculator](tools/sip-calculator/) | Calculators | [utilities](utilities.js) | [interactions.py](tests/interactions.py), [regression.py](tests/regression.py) |
| [Savings Goal](tools/savings-goal/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Simple Interest](tools/simple-interest/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Statistics Calculator](tools/statistics-calculator/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Triangle Calculator](tools/triangle-calculator/) | Calculators | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Weighted Average](tools/weighted-average/) | Calculators | [advanced](advanced.js) | [interactions.py](tests/interactions.py), [regression.py](tests/regression.py) |
| [Brick Count](tools/brick-count/) | Construction | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Concrete Volume](tools/concrete-volume/) | Construction | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Floor Plan Sketch](tools/floor-plan-sketch/) | Construction | [extras](extras.js) | [browsers.py](tests/browsers.py) |
| [Paint Quantity](tools/paint-quantity/) | Construction | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Scale Drawing](tools/scale-drawing/) | Construction | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Stair Layout](tools/stair-layout/) | Construction | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Tank Capacity](tools/tank-capacity/) | Construction | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Tapered Plot Area](tools/tapered-plot-area/) | Construction | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Border Radius Designer](tools/border-radius-designer/) | Design | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Box Shadow Designer](tools/box-shadow-designer/) | Design | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Button Designer](tools/button-designer/) | Design | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Caption Planner](tools/caption-planner/) | Design | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [Fluid Type Designer](tools/fluid-type-designer/) | Design | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Social Quote Card](tools/social-quote-card/) | Design | [extras](extras.js) | [release.py](tests/release.py) |
| [Stripe Pattern Maker](tools/stripe-pattern-maker/) | Design | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Text Shadow Designer](tools/text-shadow-designer/) | Design | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Base64 Converter](tools/base64-converter/) | Developer | [basic](basic.js) | [interactions.py](tests/interactions.py) |
| [Byte Counter](tools/byte-counter/) | Developer | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [CSS Minifier](tools/css-minifier/) | Developer | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [CSV to JSON](tools/csv-to-json/) | Developer | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Environment to JSON](tools/environment-to-json/) | Developer | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [Gradient Generator](tools/gradient-generator/) | Developer | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [HTML Entities](tools/html-entities/) | Developer | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [HTTP Headers to JSON](tools/http-headers-to-json/) | Developer | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [JSON Flatten](tools/json-flatten/) | Developer | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [JSON Formatter](tools/json-formatter/) | Developer | [basic](basic.js) | [browsers.py](tests/browsers.py), [interactions.py](tests/interactions.py), [phase5.py](tests/phase5.py), [regression.py](tests/regression.py) |
| [JSON Key Sorter](tools/json-key-sorter/) | Developer | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [JSON Lines Converter](tools/json-lines-converter/) | Developer | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [JSON Path Explorer](tools/json-path-explorer/) | Developer | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [JSON Pointer](tools/json-pointer/) | Developer | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [JSON String Escaper](tools/json-string-escaper/) | Developer | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [JSON to CSV](tools/json-to-csv/) | Developer | [collection](collection.js) | [browsers.py](tests/browsers.py), [regression.py](tests/regression.py) |
| [JSON to TypeScript](tools/json-to-typescript/) | Developer | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [JWT Decoder](tools/jwt-decoder/) | Developer | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [Markdown Table Maker](tools/markdown-table-maker/) | Developer | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [Number Base Converter](tools/number-base-converter/) | Developer | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Query String Parser](tools/query-string-parser/) | Developer | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Regex Tester](tools/regex-tester/) | Developer | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [SQL List Builder](tools/sql-list-builder/) | Developer | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [Timestamp Converter](tools/timestamp-converter/) | Developer | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [URL Batch Inspector](tools/url-batch-inspector/) | Developer | [extras](extras.js) | [interactions.py](tests/interactions.py) |
| [URL Encoder](tools/url-encoder/) | Developer | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [UTF8 Hex Converter](tools/utf8-hex-converter/) | Developer | [collection](collection.js) | [regression.py](tests/regression.py) |
| [UUID Generator](tools/uuid-generator/) | Developer | [basic](basic.js) | [interactions.py](tests/interactions.py) |
| [Unicode Inspector](tools/unicode-inspector/) | Developer | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Unix Permissions](tools/unix-permissions/) | Developer | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [XML Formatter](tools/xml-formatter/) | Developer | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [Code Editor](tools/code-editor/) | Editors | [editors](editors.js) | [browsers.py](tests/browsers.py) |
| [Design Canvas](tools/design-canvas/) | Editors | [editors](editors.js) | [browsers.py](tests/browsers.py), [release.py](tests/release.py) |
| [Layered Image Editor](tools/layered-image-editor/) | Editors | [editors](editors.js) | [release.py](tests/release.py) |
| [Markdown Studio](tools/markdown-studio/) | Editors | [editors](editors.js) | [browsers.py](tests/browsers.py) |
| [PDF Desk](tools/pdf-desk/) | Editors | [editors](editors.js) | [release.py](tests/release.py) |
| [Rich Text Editor](tools/rich-text-editor/) | Editors | [editors](editors.js) | [browsers.py](tests/browsers.py), [interactions.py](tests/interactions.py) |
| [Spreadsheet Studio](tools/spreadsheet-studio/) | Editors | [editors](editors.js) | [browsers.py](tests/browsers.py) |
| [Video Timeline](tools/video-timeline/) | Editors | [editors](editors.js) | [release.py](tests/release.py) |
| [Binary Beacon](games/binary-beacon/) | Games | [quests](quests.js) | [interactions.py](tests/interactions.py) |
| [Brick Breaker](games/brick-breaker/) | Games | [games](games.js) | [browsers.py](tests/browsers.py) |
| [Carrom Pocket](games/carrom-pocket/) | Games | [play](play.js) | [browsers.py](tests/browsers.py), [phase5.py](tests/phase5.py) |
| [Chess](games/chess/) | Games | [play](play.js) | [browsers.py](tests/browsers.py), [interactions.py](tests/interactions.py), [phase5.py](tests/phase5.py), [regression.py](tests/regression.py) |
| [Circuit 3D](games/circuit-3d/) | Games | [play](play.js) | [phase5.py](tests/phase5.py) |
| [Color Recall](games/color-recall/) | Games | [play](play.js) | [phase5.py](tests/phase5.py) |
| [Connect Four](games/connect-four/) | Games | [games](games.js) | [interactions.py](tests/interactions.py), [phase5.py](tests/phase5.py) |
| [Daily Arithmetic](games/daily-arithmetic/) | Games | [play](play.js) | [phase5.py](tests/phase5.py) |
| [Daily Crossword](games/daily-crossword/) | Games | [breaks](breaks.js) | [browsers.py](tests/browsers.py) |
| [Digit Detective](games/digit-detective/) | Games | [play](play.js) | [phase5.py](tests/phase5.py) |
| [Flash Faceoff](games/flash-faceoff/) | Games | [arcade](arcade.js) | [interactions.py](tests/interactions.py) |
| [Fraction Trail](games/fraction-trail/) | Games | [quests](quests.js) | [browsers.py](tests/browsers.py), [interactions.py](tests/interactions.py) |
| [Harbor Defense](games/harbor-defense/) | Games | [breaks](breaks.js) | [browsers.py](tests/browsers.py) |
| [Last Lantern](games/last-lantern/) | Games | [arcade](arcade.js) | [interactions.py](tests/interactions.py) |
| [Lights Out](games/lights-out/) | Games | [play](play.js) | [phase5.py](tests/phase5.py) |
| [Ludo Sprint](games/ludo-sprint/) | Games | [play](play.js) | [phase5.py](tests/phase5.py) |
| [Memory Match](games/memory-match/) | Games | [classic](classic.js) | [interactions.py](tests/interactions.py) |
| [Minesweeper](games/minesweeper/) | Games | [play](play.js) | [phase5.py](tests/phase5.py) |
| [Number Puzzle](games/number-puzzle/) | Games | [classic](classic.js) | [interactions.py](tests/interactions.py) |
| [Orbit Arithmetic](games/orbit-arithmetic/) | Games | [quests](quests.js) | [interactions.py](tests/interactions.py) |
| [Paddle Duel](games/paddle-duel/) | Games | [arcade](arcade.js) | [browsers.py](tests/browsers.py), [interactions.py](tests/interactions.py) |
| [Reaction Test](games/reaction-test/) | Games | [classic](classic.js) | [browsers.py](tests/browsers.py) |
| [Risky Roll](games/risky-roll/) | Games | [arcade](arcade.js) | [interactions.py](tests/interactions.py) |
| [Sequence Steps](games/sequence-steps/) | Games | [quests](quests.js) | [interactions.py](tests/interactions.py) |
| [Skyway 3D](games/skyway-3d/) | Games | [arcade](arcade.js) | [interactions.py](tests/interactions.py) |
| [Snake](games/snake/) | Games | [games](games.js) | [browsers.py](tests/browsers.py), [phase5.py](tests/phase5.py) |
| [Sudoku](games/sudoku/) | Games | [games](games.js) | [browsers.py](tests/browsers.py) |
| [Sudoku Quartet](games/sudoku-quartet/) | Games | [breaks](breaks.js) | [browsers.py](tests/browsers.py) |
| [Tic-Tac-Toe](games/tic-tac-toe/) | Games | [classic](classic.js) | [browsers.py](tests/browsers.py), [interactions.py](tests/interactions.py), [phase5.py](tests/phase5.py) |
| [Tower Flip 3D](games/tower-flip-3d/) | Games | [arcade](arcade.js) | [interactions.py](tests/interactions.py) |
| [Typing Speed Test](games/typing-speed-test/) | Games | [games](games.js) | [interactions.py](tests/interactions.py) |
| [Word Rescue](games/word-rescue/) | Games | [play](play.js) | [phase5.py](tests/phase5.py) |
| [Word Scramble](games/word-scramble/) | Games | [games](games.js) | [interactions.py](tests/interactions.py) |
| [Word Search](games/word-search/) | Games | [play](play.js) | [phase5.py](tests/phase5.py) |
| [Word Workshop](games/word-workshop/) | Games | [quests](quests.js) | [interactions.py](tests/interactions.py) |
| [AI Background Remover](tools/ai-background-remover/) | Images | [documents](documents.js) | [documents.py](tests/documents.py) |
| [Bulk Image Compressor](tools/bulk-image-compressor/) | Images | [documents](documents.js) | [phase5.py](tests/phase5.py), [release.py](tests/release.py) |
| [Circle Avatar](tools/circle-avatar/) | Images | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Color Key Remover](tools/color-key-remover/) | Images | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Flip Image](tools/flip-image/) | Images | [advanced](advanced.js) | [release.py](tests/release.py) |
| [Image Border](tools/image-border/) | Images | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Image Caption](tools/image-caption/) | Images | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Image Collage](tools/image-collage/) | Images | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Image Comparison](tools/image-comparison/) | Images | [documents](documents.js) | [documents.py](tests/documents.py) |
| [Image Compressor](tools/image-compressor/) | Images | [basic](basic.js) | [release.py](tests/release.py) |
| [Image Converter](tools/image-converter/) | Images | [files](files.js) | [release.py](tests/release.py) |
| [Image Cropper](tools/image-cropper/) | Images | [files](files.js) | [media.py](tests/media.py) |
| [Image Redactor](tools/image-redactor/) | Images | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Image Resizer](tools/image-resizer/) | Images | [files](files.js) | [media.py](tests/media.py) |
| [Image Watermark](tools/image-watermark/) | Images | [advanced](advanced.js) | [release.py](tests/release.py) |
| [Image to Base64](tools/image-to-base64/) | Images | [documents](documents.js) | [documents.py](tests/documents.py) |
| [Image to Text](tools/image-to-text/) | Images | [documents](documents.js) | [documents.py](tests/documents.py) |
| [Meme Generator](tools/meme-generator/) | Images | [documents](documents.js) | [release.py](tests/release.py) |
| [Passport Photo Maker](tools/passport-photo-maker/) | Images | [files](files.js) | [media.py](tests/media.py) |
| [Photo Adjustments](tools/photo-adjustments/) | Images | [advanced](advanced.js) | [release.py](tests/release.py) |
| [Photo Enhancer](tools/photo-enhancer/) | Images | [documents](documents.js) | [release.py](tests/release.py) |
| [Photo Filters](tools/photo-filters/) | Images | [advanced](advanced.js) | [release.py](tests/release.py) |
| [Pixel Art Maker](tools/pixel-art-maker/) | Images | [advanced](advanced.js) | [release.py](tests/release.py) |
| [Rotate Image](tools/rotate-image/) | Images | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Rounded Corners](tools/rounded-corners/) | Images | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Screenshot Beautifier](tools/screenshot-beautifier/) | Images | [documents](documents.js) | [release.py](tests/release.py) |
| [Social Banner Maker](tools/social-banner-maker/) | Images | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Audio Cutter](tools/audio-cutter/) | Media | [av](av.js) | [release.py](tests/release.py) |
| [Audio Normalizer](tools/audio-normalizer/) | Media | [av](av.js) | [release.py](tests/release.py) |
| [Mono Mixer](tools/mono-mixer/) | Media | [av](av.js) | [release.py](tests/release.py) |
| [Reverse Audio](tools/reverse-audio/) | Media | [av](av.js) | [release.py](tests/release.py) |
| [Screen Recorder](tools/screen-recorder/) | Media | [av](av.js) | [regression.py](tests/regression.py), [release.py](tests/release.py) |
| [Video Compressor](tools/video-compressor/) | Media | [av](av.js) | [release.py](tests/release.py) |
| [Video Frame](tools/video-frame/) | Media | [av](av.js) | [release.py](tests/release.py) |
| [Video Trimmer](tools/video-trimmer/) | Media | [av](av.js) | [release.py](tests/release.py) |
| [Video to GIF](tools/video-to-gif/) | Media | [av](av.js) | [release.py](tests/release.py) |
| [Voice Recorder](tools/voice-recorder/) | Media | [av](av.js) | [regression.py](tests/regression.py), [release.py](tests/release.py) |
| [WAV Converter](tools/wav-converter/) | Media | [av](av.js) | [release.py](tests/release.py) |
| [Image to PDF](tools/image-to-pdf/) | PDF | [files](files.js) | [media.py](tests/media.py) |
| [Insert Blank Pages](tools/insert-blank-pages/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Merge PDF](tools/merge-pdf/) | PDF | [files](files.js) | [media.py](tests/media.py) |
| [Organize PDF](tools/organize-pdf/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [PDF Annotation](tools/pdf-annotation/) | PDF | [documents](documents.js) | [documents.py](tests/documents.py) |
| [PDF Compressor](tools/pdf-compressor/) | PDF | [documents](documents.js) | [browsers.py](tests/browsers.py), [release.py](tests/release.py) |
| [PDF Crop Margins](tools/pdf-crop-margins/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [PDF Highlight Stamp](tools/pdf-highlight-stamp/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [PDF Image Overlay](tools/pdf-image-overlay/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [PDF Metadata Editor](tools/pdf-metadata-editor/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [PDF Page Layout](tools/pdf-page-layout/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [PDF Page Numbers](tools/pdf-page-numbers/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [PDF Page Selector](tools/pdf-page-selector/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [PDF Signature](tools/pdf-signature/) | PDF | [documents](documents.js) | [documents.py](tests/documents.py) |
| [PDF Text Extractor](tools/pdf-text-extractor/) | PDF | [documents](documents.js) | [documents.py](tests/documents.py) |
| [PDF Viewer](tools/pdf-viewer/) | PDF | [documents](documents.js) | [documents.py](tests/documents.py) |
| [PDF to Excel](tools/pdf-to-excel/) | PDF | [documents](documents.js) | [release.py](tests/release.py) |
| [PDF to JPG](tools/pdf-to-jpg/) | PDF | [documents](documents.js) | [release.py](tests/release.py) |
| [PDF to Word](tools/pdf-to-word/) | PDF | [documents](documents.js) | [release.py](tests/release.py) |
| [Remove PDF Pages](tools/remove-pdf-pages/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Reverse PDF](tools/reverse-pdf/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Rotate PDF](tools/rotate-pdf/) | PDF | [files](files.js) | [media.py](tests/media.py) |
| [Split PDF](tools/split-pdf/) | PDF | [files](files.js) | [media.py](tests/media.py) |
| [Watermark PDF](tools/watermark-pdf/) | PDF | [advanced](advanced.js) | [media.py](tests/media.py) |
| [Budget Envelopes](tools/budget-envelopes/) | Planning | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Data Transfer Cost](tools/data-transfer-cost/) | Planning | [desk](desk.js) | [regression.py](tests/regression.py) |
| [Debt Payoff](tools/debt-payoff/) | Planning | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Decision Maker](tools/decision-maker/) | Planning | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Down Payment Planner](tools/down-payment-planner/) | Planning | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Emergency Fund](tools/emergency-fund/) | Planning | [desk](desk.js) | [regression.py](tests/regression.py) |
| [Freelance Rate](tools/freelance-rate/) | Planning | [desk](desk.js) | [regression.py](tests/regression.py) |
| [Habit Tracker](tools/habit-tracker/) | Planning | [daily](daily.js) | [phase5.py](tests/phase5.py) |
| [Inflation Planner](tools/inflation-planner/) | Planning | [desk](desk.js) | [regression.py](tests/regression.py) |
| [Loan Comparison](tools/loan-comparison/) | Planning | [desk](desk.js) | [browsers.py](tests/browsers.py) |
| [Loan Schedule](tools/loan-schedule/) | Planning | [desk](desk.js) | [regression.py](tests/regression.py) |
| [Meeting Agenda](tools/meeting-agenda/) | Planning | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Packing Weight](tools/packing-weight/) | Planning | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Reading Planner](tools/reading-planner/) | Planning | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Real Return](tools/real-return/) | Planning | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Recipe Scaler](tools/recipe-scaler/) | Planning | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Recurring Deposit](tools/recurring-deposit/) | Planning | [desk](desk.js) | [regression.py](tests/regression.py) |
| [Rent Split](tools/rent-split/) | Planning | [desk](desk.js) | [regression.py](tests/regression.py) |
| [Salary Calculator](tools/salary-calculator/) | Planning | [desk](desk.js) | [regression.py](tests/regression.py) |
| [Savings Rate](tools/savings-rate/) | Planning | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Shopping List](tools/shopping-list/) | Planning | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Step Up SIP Planner](tools/step-up-sip-planner/) | Planning | [desk](desk.js) | [regression.py](tests/regression.py) |
| [Subscription Audit](tools/subscription-audit/) | Planning | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Trip Budget](tools/trip-budget/) | Planning | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Business Days](tools/business-days/) | Productivity | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [Countdown](tools/countdown/) | Productivity | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [Date Difference](tools/date-difference/) | Productivity | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Date Offset](tools/date-offset/) | Productivity | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Kanban Board](tools/kanban-board/) | Productivity | [desk](desk.js) | [browsers.py](tests/browsers.py) |
| [Notes](tools/notes/) | Productivity | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [Pomodoro](tools/pomodoro/) | Productivity | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [Stopwatch](tools/stopwatch/) | Productivity | [basic](basic.js) | [interactions.py](tests/interactions.py) |
| [To-Do List](tools/to-do-list/) | Productivity | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [Work Hours](tools/work-hours/) | Productivity | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Workflow Builder](tools/workflow-builder/) | Productivity | [pipeline](pipeline.js) | [browsers.py](tests/browsers.py), [release.py](tests/release.py) |
| [World Clock](tools/world-clock/) | Productivity | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Anonymous Apex Builder](tools/anonymous-apex-builder/) | Salesforce | [pro](pro.js) | [interactions.py](tests/interactions.py) |
| [Apex Dependency Map](tools/apex-dependency-map/) | Salesforce | [sfstudio](sfstudio.js) | [browsers.py](tests/browsers.py) |
| [Apex Formatter](tools/apex-formatter/) | Salesforce | [hub](hub.js) | [interactions.py](tests/interactions.py) |
| [Apex HTTP Integration](tools/apex-http-integration/) | Salesforce | [pro](pro.js) | [interactions.py](tests/interactions.py) |
| [Apex Log Viewer](tools/apex-log-viewer/) | Salesforce | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [Apex Loop Practice](tools/apex-loop-practice/) | Salesforce | [pro](pro.js) | [interactions.py](tests/interactions.py) |
| [Apex Review](tools/apex-review/) | Salesforce | [sfstudio](sfstudio.js) | [browsers.py](tests/browsers.py) |
| [Apex String Generator](tools/apex-string-generator/) | Salesforce | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [Apex Studio](tools/apex-studio/) | Salesforce | [sfstudio](sfstudio.js) | [browsers.py](tests/browsers.py) |
| [Apex Test Class Builder](tools/apex-test-class-builder/) | Salesforce | [pro](pro.js) | [interactions.py](tests/interactions.py) |
| [Apex Test Data Generator](tools/apex-test-data-generator/) | Salesforce | [hub](hub.js) | [interactions.py](tests/interactions.py) |
| [Bulk ID Converter](tools/bulk-id-converter/) | Salesforce | [hub](hub.js) | [phase5.py](tests/phase5.py) |
| [Custom Field Name Builder](tools/custom-field-name-builder/) | Salesforce | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [Debug Log Analyzer](tools/debug-log-analyzer/) | Salesforce | [hub](hub.js) | [interactions.py](tests/interactions.py) |
| [Deployment Checklist](tools/deployment-checklist/) | Salesforce | [hub](hub.js) | [interactions.py](tests/interactions.py) |
| [Deployment Manifest](tools/deployment-manifest/) | Salesforce | [pro](pro.js) | [browsers.py](tests/browsers.py) |
| [Execution Waterfall](tools/execution-waterfall/) | Salesforce | [sfstudio](sfstudio.js) | [browsers.py](tests/browsers.py) |
| [Flow Map](tools/flow-map/) | Salesforce | [sfstudio](sfstudio.js) | [browsers.py](tests/browsers.py) |
| [Formula Formatter](tools/formula-formatter/) | Salesforce | [hub](hub.js) | [interactions.py](tests/interactions.py) |
| [Formula Validator](tools/formula-validator/) | Salesforce | [pro](pro.js) | [interactions.py](tests/interactions.py) |
| [Governor Limit Chart](tools/governor-limit-chart/) | Salesforce | [pro](pro.js) | [browsers.py](tests/browsers.py) |
| [ID Prefix Finder](tools/id-prefix-finder/) | Salesforce | [hub](hub.js) | [interactions.py](tests/interactions.py) |
| [JSON to Apex](tools/json-to-apex/) | Salesforce | [hub](hub.js) | [browsers.py](tests/browsers.py), [phase5.py](tests/phase5.py) |
| [LWC Record Form](tools/lwc-record-form/) | Salesforce | [pro](pro.js) | [interactions.py](tests/interactions.py) |
| [LWC Starter](tools/lwc-starter/) | Salesforce | [hub](hub.js) | [browsers.py](tests/browsers.py) |
| [Log Timeline](tools/log-timeline/) | Salesforce | [pro](pro.js) | [browsers.py](tests/browsers.py) |
| [Metadata Compare](tools/metadata-compare/) | Salesforce | [sfstudio](sfstudio.js) | [browsers.py](tests/browsers.py) |
| [Object ID Lookup](tools/object-id-lookup/) | Salesforce | [pro](pro.js) | [interactions.py](tests/interactions.py) |
| [Package XML Generator](tools/package-xml-generator/) | Salesforce | [hub](hub.js) | [phase5.py](tests/phase5.py) |
| [Record Factory](tools/record-factory/) | Salesforce | [sfstudio](sfstudio.js) | [interactions.py](tests/interactions.py) |
| [Record URL Builder](tools/record-url-builder/) | Salesforce | [hub](hub.js) | [interactions.py](tests/interactions.py) |
| [SOQL Builder](tools/soql-builder/) | Salesforce | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [SOQL IN List](tools/soql-in-list/) | Salesforce | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [SOQL Playground](tools/soql-playground/) | Salesforce | [pro](pro.js) | [interactions.py](tests/interactions.py) |
| [SOQL Relationship Map](tools/soql-relationship-map/) | Salesforce | [sfstudio](sfstudio.js) | [interactions.py](tests/interactions.py) |
| [SOQL to Apex](tools/soql-to-apex/) | Salesforce | [pro](pro.js) | [interactions.py](tests/interactions.py) |
| [Salesforce ID Converter](tools/salesforce-id-converter/) | Salesforce | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [Salesforce ID Extractor](tools/salesforce-id-extractor/) | Salesforce | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [Salesforce Interview Lab](tools/salesforce-interview-lab/) | Salesforce | [sfstudio](sfstudio.js) | [interactions.py](tests/interactions.py) |
| [Trigger Framework](tools/trigger-framework/) | Salesforce | [pro](pro.js) | [interactions.py](tests/interactions.py) |
| [Visual SOQL Builder](tools/visual-soql-builder/) | Salesforce | [hub](hub.js) | [browsers.py](tests/browsers.py), [phase5.py](tests/phase5.py) |
| [Background Replacement](tools/background-replacement/) | Studio | [studio](studio.js) | [release.py](tests/release.py) |
| [CSV Editor](tools/csv-editor/) | Studio | [studio](studio.js) | [release.py](tests/release.py) |
| [Compare Excel](tools/compare-excel/) | Studio | [studio](studio.js) | [release.py](tests/release.py) |
| [Compare PDFs](tools/compare-pdfs/) | Studio | [studio](studio.js) | [release.py](tests/release.py) |
| [Compare Word](tools/compare-word/) | Studio | [studio](studio.js) | [release.py](tests/release.py) |
| [Image Workflow](tools/image-workflow/) | Studio | [studio](studio.js) | [release.py](tests/release.py) |
| [Object Patch](tools/object-patch/) | Studio | [studio](studio.js) | [release.py](tests/release.py) |
| [PDF to PowerPoint](tools/pdf-to-powerpoint/) | Studio | [studio](studio.js) | [release.py](tests/release.py) |
| [QR Scanner](tools/qr-scanner/) | Studio | [studio](studio.js) | [release.py](tests/release.py) |
| [Scanned PDF OCR](tools/scanned-pdf-ocr/) | Studio | [studio](studio.js) | [release.py](tests/release.py) |
| [Arithmetic Sequence](tools/arithmetic-sequence/) | Study | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Attendance Planner](tools/attendance-planner/) | Study | [daily](daily.js) | [regression.py](tests/regression.py) |
| [CGPA Calculator](tools/cgpa-calculator/) | Study | [daily](daily.js) | [phase5.py](tests/phase5.py) |
| [Combinations Calculator](tools/combinations-calculator/) | Study | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Cylinder Calculator](tools/cylinder-calculator/) | Study | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Distance Between Points](tools/distance-between-points/) | Study | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Exam Time Split](tools/exam-time-split/) | Study | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Final Exam Target](tools/final-exam-target/) | Study | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Flashcard Maker](tools/flashcard-maker/) | Study | [daily](daily.js) | [phase5.py](tests/phase5.py) |
| [Percentile Rank](tools/percentile-rank/) | Study | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Quadratic Solver](tools/quadratic-solver/) | Study | [daily](daily.js) | [regression.py](tests/regression.py) |
| [Revision Planner](tools/revision-planner/) | Study | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Scientific Calculator](tools/scientific-calculator/) | Study | [daily](daily.js) | [browsers.py](tests/browsers.py), [phase5.py](tests/phase5.py) |
| [Study Streak Target](tools/study-streak-target/) | Study | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Timetable Maker](tools/timetable-maker/) | Study | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Typing Practice](tools/typing-practice/) | Study | [daily](daily.js) | [interactions.py](tests/interactions.py) |
| [Vector Components](tools/vector-components/) | Study | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Weighted Grade](tools/weighted-grade/) | Study | [extras](extras.js) | [regression.py](tests/regression.py) |
| [Action Item Extractor](tools/action-item-extractor/) | Text | [desk](desk.js) | [interactions.py](tests/interactions.py) |
| [Anagram Checker](tools/anagram-checker/) | Text | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [Case Converter](tools/case-converter/) | Text | [basic](basic.js) | [interactions.py](tests/interactions.py) |
| [Duplicate Line Remover](tools/duplicate-line-remover/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Email List Extractor](tools/email-list-extractor/) | Text | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [Find and Replace](tools/find-and-replace/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Initials Maker](tools/initials-maker/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [JSON Schema Draft](tools/json-schema-draft/) | Text | [desk](desk.js) | [interactions.py](tests/interactions.py) |
| [Line Numberer](tools/line-numberer/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Line Sorter](tools/line-sorter/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [List Comparison](tools/list-comparison/) | Text | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [List Joiner](tools/list-joiner/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Meeting Minutes](tools/meeting-minutes/) | Text | [desk](desk.js) | [interactions.py](tests/interactions.py) |
| [Palindrome Checker](tools/palindrome-checker/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Paragraph Formatter](tools/paragraph-formatter/) | Text | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [Reading Time](tools/reading-time/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Slug Generator](tools/slug-generator/) | Text | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Text Compare](tools/text-compare/) | Text | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [Text Redactor](tools/text-redactor/) | Text | [desk](desk.js) | [interactions.py](tests/interactions.py) |
| [Text Reverser](tools/text-reverser/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [URL Extractor](tools/url-extractor/) | Text | [advanced](advanced.js) | [interactions.py](tests/interactions.py) |
| [Whitespace Cleaner](tools/whitespace-cleaner/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Word Counter](tools/word-counter/) | Text | [basic](basic.js) | [browsers.py](tests/browsers.py), [interactions.py](tests/interactions.py) |
| [Word Frequency](tools/word-frequency/) | Text | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Coin Toss](tools/coin-toss/) | Utilities | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Color Picker](tools/color-picker/) | Utilities | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Contrast Checker](tools/contrast-checker/) | Utilities | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Dice Roller](tools/dice-roller/) | Utilities | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Palette Generator](tools/palette-generator/) | Utilities | [collection](collection.js) | [regression.py](tests/regression.py) |
| [Password Generator](tools/password-generator/) | Utilities | [basic](basic.js) | [interactions.py](tests/interactions.py) |
| [QR Generator](tools/qr-generator/) | Utilities | [files](files.js) | [regression.py](tests/regression.py), [release.py](tests/release.py) |
| [Random Number Generator](tools/random-number-generator/) | Utilities | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Random Picker](tools/random-picker/) | Utilities | [basic](basic.js) | [interactions.py](tests/interactions.py) |
| [Spin Wheel](tools/spin-wheel/) | Utilities | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
| [Team Generator](tools/team-generator/) | Utilities | [collection](collection.js) | [interactions.py](tests/interactions.py) |
| [Unit Converter](tools/unit-converter/) | Utilities | [utilities](utilities.js) | [interactions.py](tests/interactions.py) |
