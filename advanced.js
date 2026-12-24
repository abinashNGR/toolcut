export function register(add,games){
function pageNumbers(s, total) {
  const pages = [];
  for (const token of s.split(",")) {
    const range = token.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    checkInput(range, "Use page numbers or ranges such as 1, 3-5.");
    const start = Number(range[1]),
      end = Number(range[2] ?? start);
    checkInput(
      start >= 1 && start <= total && end >= 1 && end <= total,
      "Choose pages between 1 and " + total + ".",
    );
    const step = end >= start ? 1 : -1;
    for (let i = start; ; i += step) {
      pages.push(i - 1);
      if (i === end) break;
    }
  }
  return pages;
}
function advancedPDF() {
  const range = field("Pages or ranges", "pages", "1");
  const pdfInput =
    '<input aria-label="PDF" type="file" accept="application/pdf">';
  for (const [name, desc, params] of [
    [
      "Organize PDF",
      "Reorder or repeat pages using a list such as 3, 1-2, 3.",
      field("New order", "pages", "2,1"),
    ],
    [
      "Remove PDF Pages",
      "Delete selected pages from a copy of the PDF.",
      range,
    ],
    [
      "Reverse PDF",
      "Put the last page first and reverse the entire document.",
      "",
    ],
    [
      "PDF Page Numbers",
      "Add a numbered footer to each page.",
      numeric("Start at", "startNumber", 1),
    ],
    [
      "Watermark PDF",
      "Stamp diagonal text on every page.",
      field("Watermark", "stamp", "DRAFT"),
    ],
    [
      "PDF Metadata Editor",
      "Update title, author and subject without changing pages.",
      field("Title", "titleText") +
        field("Author", "author") +
        field("Subject", "subject"),
    ],
    [
      "Insert Blank Pages",
      "Insert matching blank pages after a page. Use 0 to prepend.",
      numeric("After page", "position", 1) +
        numeric("Blank pages", "copies", 1),
    ],
    [
      "PDF Page Selector",
      "Extract odd or even pages for separate print runs.",
      choice("Keep", "parity", ["Odd", "Even"]),
    ],
    [
      "PDF Crop Margins",
      "Hide an equal margin on each side. Cropping does not erase hidden content.",
      numeric("Inset in points", "inset", 18),
    ],
    [
      "PDF Highlight Stamp",
      "Mark selected pages with a colored label in the top corner.",
      range + field("Label", "stamp", "REVIEW"),
    ],
    [
      "PDF Image Overlay",
      "Place a PNG or JPEG logo on every page.",
      '<label>Logo<input id="logoFile" type="file" accept="image/png,image/jpeg"></label>' +
        numeric("Width in points", "logoWidth", 60),
    ],
    [
      "PDF Page Layout",
      "Fit two original pages side by side on each landscape A4 sheet.",
      "",
    ],
  ]) {
    add("PDF", name, desc, () =>
      fileTask(pdfInput + params, "Create PDF", async () => {
        const file = $("#work input[type=file]").files[0];
        checkInput(file, "Select a PDF.");
        const options = Object.fromEntries(
          Array.from(document.querySelectorAll("#work [id]")).map((el) => [
            el.id,
            el.value,
          ]),
        );
        const logo = $("#logoFile")?.files[0];
        const { PDFDocument, rgb, degrees, StandardFonts } = await library(
          "PDFLib",
          "pdf-lib.min",
        );
        const doc = await PDFDocument.load(await file.arrayBuffer());
        let result = doc;
        const pages = doc.getPages(),
          n = pages.length;
        checkInput(n, "No pages found.");
        const selected = options.pages ? pageNumbers(options.pages, n) : [];
        if (params.includes('id="pages"'))
          checkInput(selected.length, "Enter page numbers.");
        if (
          [
            "Organize PDF",
            "Remove PDF Pages",
            "Reverse PDF",
            "PDF Page Selector",
          ].includes(name)
        ) {
          let ids = doc.getPageIndices();
          if (name === "Organize PDF") ids = selected;
          else if (name === "Remove PDF Pages")
            ids = ids.filter((i) => !selected.includes(i));
          else if (name === "Reverse PDF") ids.reverse();
          else
            ids = ids.filter(
              (i) => i % 2 === Number(options.parity === "Even"),
            );
          checkInput(ids.length, "Keep at least one page.");
          result = await PDFDocument.create();
          for (const p of await result.copyPages(doc, ids)) result.addPage(p);
        } else if (name === "PDF Page Layout") {
          result = await PDFDocument.create();
          let sheet;
          for (let i = 0; i < n; i++) {
            if (i % 2 === 0) sheet = result.addPage([842, 595]);
            if (!pages[i].node.Contents()) continue;
            const p = await result.embedPage(pages[i]);
            const scale = Math.min(397 / p.width, 571 / p.height);
            sheet.drawPage(p, {
              x: (i % 2) * 421 + (421 - p.width * scale) / 2,
              y: (595 - p.height * scale) / 2,
              width: p.width * scale,
              height: p.height * scale,
            });
          }
        } else if (name === "Insert Blank Pages") {
          const at = integer("position", 0, n),
            count = integer("copies", 1, 100);
          const { width, height } = pages[Math.max(0, at - 1)].getSize();
          for (let i = 0; i < count; i++) doc.insertPage(at, [width, height]);
        } else if (name === "PDF Metadata Editor") {
          doc.setTitle(options.titleText);
          doc.setAuthor(options.author);
          doc.setSubject(options.subject);
        } else {
          let picture;
          if (name === "PDF Image Overlay") {
            checkInput(logo, "Choose a PNG or JPEG logo.");
            const bytes = await logo.arrayBuffer();
            picture =
              logo.type === "image/png"
                ? await doc.embedPng(bytes)
                : await doc.embedJpg(bytes);
          }
          const font = await doc.embedFont(StandardFonts.HelveticaBold);
          if (options.stamp !== undefined)
            checkInput(
              options.stamp.trim() && options.stamp.length <= 100,
              "Enter 1–100 characters.",
            );
          for (const [i, p] of pages.entries()) {
            const { x, y, width: w, height: h } = p.getCropBox();
            if (name === "PDF Crop Margins") {
              const m = integer(
                "inset",
                0,
                Math.floor((Math.min(w, h) - 1) / 2),
              );
              p.setCropBox(x + m, y + m, w - 2 * m, h - 2 * m);
            } else if (picture) {
              const width = Math.min(
                  integer("logoWidth", 1, 2000),
                  w * 0.8,
                  (h * 0.8 * picture.width) / picture.height,
                ),
                height = (width * picture.height) / picture.width;
              p.drawImage(picture, {
                x: x + w * 0.95 - width,
                y: y + h * 0.95 - height,
                width,
                height,
              });
            } else if (name === "PDF Page Numbers") {
              const label = String(integer("startNumber", 0, 999999) + i);
              p.drawText(label, {
                font,
                size: 11,
                x: x + (w - font.widthOfTextAtSize(label, 11)) / 2,
                y: y + 12,
              });
            } else if (name === "Watermark PDF") {
              const size = Math.min(
                w * 0.15,
                (w * 0.74) / font.widthOfTextAtSize(options.stamp, 1),
                (h * 0.6) / font.widthOfTextAtSize(options.stamp, 1),
              );
              const length = font.widthOfTextAtSize(options.stamp, size);
              p.drawText(options.stamp, {
                font,
                size,
                rotate: degrees(30),
                opacity: 0.22,
                color: rgb(0.28, 0.16, 0.65),
                x: x + w / 2 - length * 0.433,
                y: y + h / 2 - length * 0.25,
              });
            } else if (selected.includes(i)) {
              const size = Math.min(
                14,
                (w * 0.6) / font.widthOfTextAtSize(options.stamp, 1),
              );
              p.drawRectangle({
                x: x + 10,
                y: y + h - 36,
                width: font.widthOfTextAtSize(options.stamp, size) + 16,
                height: 26,
                color: rgb(1, 0.86, 0.35),
              });
              p.drawText(options.stamp, {
                font,
                size,
                x: x + 18,
                y: y + h - 28,
              });
            }
          }
        }
        return [
          new Blob([await result.save()], { type: "application/pdf" }),
          "toolcut.pdf",
        ];
      }),
    );
  }
}
function advancedImages() {
  const color = field("Color", "paint", "#7045f7", "color");
  for (const [name, desc, params] of [
    [
      "Image Watermark",
      "Place translucent text across your image.",
      field("Text", "caption", "SAMPLE") + color,
    ],
    [
      "Rotate Image",
      "Turn a picture clockwise in 90-degree steps.",
      choice("Degrees", "rotation", [90, 180, 270]),
    ],
    [
      "Flip Image",
      "Mirror a picture horizontally or vertically.",
      choice("Direction", "axis", ["Horizontal", "Vertical"]),
    ],
    [
      "Photo Adjustments",
      "Fine-tune brightness, contrast and saturation.",
      numeric("Brightness (%)", "brightness", 110) +
        numeric("Contrast (%)", "contrast", 110) +
        numeric("Saturation (%)", "saturation", 105),
    ],
    [
      "Pixel Art Maker",
      "Reduce detail with nearest-neighbor blocks.",
      numeric("Block size (px)", "block", 12),
    ],
    [
      "Image Border",
      "Add a solid frame around an image.",
      numeric("Border (px)", "border", 24) + color,
    ],
    [
      "Circle Avatar",
      "Create a circular profile photo with transparent corners.",
      numeric("Size (px)", "size", 512),
    ],
    [
      "Rounded Corners",
      "Clip a picture to a rounded rectangle.",
      numeric("Corner radius (px)", "radius", 32),
    ],
    [
      "Image Collage",
      "Arrange multiple photos in a square-tile grid.",
      numeric("Columns", "columns", 2) + numeric("Tile size", "tile", 400),
    ],
    [
      "Color Key Remover",
      "Make pixels near a selected background color transparent.",
      field("Background", "paint", "#ffffff", "color") +
        numeric("Tolerance (0–255)", "tolerance", 25),
    ],
    [
      "Photo Filters",
      "Preview monochrome, sepia, negative and soft blur effects.",
      choice("Effect", "effect", ["Monochrome", "Sepia", "Negative", "Blur"]),
    ],
    [
      "Image Caption",
      "Add a caption strip below your picture.",
      field("Caption", "caption", "A day to remember") + color,
    ],
    [
      "Image Redactor",
      "Permanently cover a rectangular area in a new flattened PNG.",
      numeric("Left", "left", 0) +
        numeric("Top", "top", 0) +
        numeric("Width", "width", 100) +
        numeric("Height", "height", 50),
    ],
    [
      "Social Banner Maker",
      "Center crop to a landscape, portrait or square preset.",
      choice("Dimensions", "preset", [
        "1200x630",
        "1080x1350",
        "1080x1080",
        "1920x1080",
      ]),
    ],
  ]) {
    const collage = name === "Image Collage";
    add("Images", name, desc, () =>
      fileTask(
        '<input aria-label="Images" type="file" accept="image/png,image/jpeg,image/webp" ' +
          (collage ? "multiple" : "") +
          ">" +
          params,
        "Preview PNG",
        async () => {
          const files = Array.from($("#work input[type=file]").files);
          checkInput(files.length && files.length <= 36, "Choose 1–36 images.");
          const img = await createImageBitmap(files[0]);
          try {
            let w = img.width,
              h = img.height,
              W = w,
              H = h;
            const angle = $("#rotation") ? Number(val("rotation")) : 0;
            const frame = $("#border") ? integer("border", 0, 1000) : 0;
            const cap = Math.max(24, Math.round(w * 0.1));
            const cols = collage ? integer("columns", 1, 6) : 1,
              tile = collage ? integer("tile", 32, 2000) : 0;
            if (angle % 180) [W, H] = [h, w];
            if (frame) {
              W += frame * 2;
              H += frame * 2;
            }
            if (name === "Image Caption") H += cap;
            if ($("#size")) W = H = integer("size", 16, 4000);
            if ($("#preset")) [W, H] = val("preset").split("x").map(Number);
            if (collage) {
              W = cols * tile;
              H = Math.ceil(files.length / cols) * tile;
            }
            checkInput(
              W * H <= 25000000 && Math.max(W, H) <= 16000,
              "Output is too large. Use a smaller image or tile size.",
            );
            const c = document.createElement("canvas");
            c.width = W;
            c.height = H;
            const g = c.getContext("2d");
            function cover(bitmap, x, y, a, b) {
              const scale = Math.max(a / bitmap.width, b / bitmap.height);
              g.drawImage(
                bitmap,
                (bitmap.width - a / scale) / 2,
                (bitmap.height - b / scale) / 2,
                a / scale,
                b / scale,
                x,
                y,
                a,
                b,
              );
            }
            if (collage) {
              for (let i = 0; i < files.length; i++) {
                const bitmap = i ? await createImageBitmap(files[i]) : img;
                cover(
                  bitmap,
                  (i % cols) * tile,
                  Math.floor(i / cols) * tile,
                  tile,
                  tile,
                );
                if (i) bitmap.close();
              }
            } else if ($("#block")) {
              const step = integer("block", 1, 1000),
                mini = document.createElement("canvas");
              mini.width = Math.ceil(w / step);
              mini.height = Math.ceil(h / step);
              mini
                .getContext("2d")
                .drawImage(img, 0, 0, mini.width, mini.height);
              g.imageSmoothingEnabled = false;
              g.drawImage(mini, 0, 0, w, h);
            } else {
              if (frame) {
                g.fillStyle = val("paint");
                g.fillRect(0, 0, W, H);
              }
              if ($("#size")) {
                g.beginPath();
                g.arc(W / 2, H / 2, W / 2, 0, 2 * Math.PI);
                g.clip();
              }
              if ($("#radius")) {
                g.beginPath();
                g.roundRect(0, 0, w, h, integer("radius", 0, 10000));
                g.clip();
              }
              if ($("#effect"))
                g.filter = {
                  Monochrome: "grayscale(1)",
                  Sepia: "sepia(1)",
                  Negative: "invert(1)",
                  Blur: "blur(5px)",
                }[val("effect")];
              if ($("#contrast"))
                g.filter =
                  "brightness(" +
                  integer("brightness", 0, 500) +
                  "%) contrast(" +
                  integer("contrast", 0, 500) +
                  "%) saturate(" +
                  integer("saturation", 0, 500) +
                  "%)";
              if (angle) {
                g.translate(W / 2, H / 2);
                g.rotate((angle * Math.PI) / 180);
                g.translate(-w / 2, -h / 2);
              }
              if ($("#axis")) {
                const horizontal = val("axis") === "Horizontal";
                g.translate(horizontal ? w : 0, horizontal ? 0 : h);
                g.scale(horizontal ? -1 : 1, horizontal ? 1 : -1);
              }
              if ($("#preset") || $("#size")) cover(img, 0, 0, W, H);
              else g.drawImage(img, frame, frame);
              if ($("#caption")) {
                const text = val("caption");
                checkInput(text, "Enter text.");
                const overlay = name === "Image Watermark";
                g.fillStyle = val("paint");
                if (!overlay) {
                  g.fillRect(0, h, w, cap);
                  g.fillStyle = "white";
                } else g.globalAlpha = 0.65;
                g.textAlign = "center";
                g.textBaseline = "middle";
                g.font =
                  "bold " + (overlay ? w * 0.1 : cap * 0.5) + "px sans-serif";
                g.fillText(
                  text,
                  w / 2,
                  overlay ? h / 2 : h + cap / 2,
                  w * 0.92,
                );
              }
              if ($("#left")) {
                const x = integer("left", 0, w - 1),
                  y = integer("top", 0, h - 1);
                g.fillStyle = "black";
                g.fillRect(
                  x,
                  y,
                  integer("width", 1, w - x),
                  integer("height", 1, h - y),
                );
              }
              if ($("#tolerance")) {
                const target = val("paint")
                    .slice(1)
                    .match(/../g)
                    .map((x) => parseInt(x, 16)),
                  tol = integer("tolerance", 0, 255);
                const data = g.getImageData(0, 0, w, h),
                  p = data.data;
                for (let i = 0; i < p.length; i += 4)
                  if (
                    Math.max(
                      Math.abs(p[i] - target[0]),
                      Math.abs(p[i + 1] - target[1]),
                      Math.abs(p[i + 2] - target[2]),
                    ) <= tol
                  )
                    p[i + 3] = 0;
                g.putImageData(data, 0, 0);
              }
            }
            return [await canvasBlob(c), "toolcut.png", c];
          } finally {
            img.close();
          }
        },
      ),
    );
  }
}
function extraTools() {
  function transform(group, name, desc, fn) {
    add(group, name, desc, () =>
      setup(area, {
        Run: guarded(() => {
          const text = input().trim();
          checkInput(text, "Enter a value first.");
          return fn(text);
        }),
      }),
    );
  }
  const lines = (s) =>
    s
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
  transform(
    "Salesforce",
    "SOQL IN List",
    "Turn one value per line into a quoted IN clause.",
    (s) =>
      "IN (" +
      [...new Set(lines(s))]
        .map(
          (v) => "'" + v.replaceAll("\\", "\\\\").replaceAll("'", "\\'") + "'",
        )
        .join(", ") +
      ")",
  );
  transform(
    "Salesforce",
    "Salesforce ID Extractor",
    "Find distinct 15 or 18 character record ID candidates in logs.",
    (s) =>
      [...new Set(s.match(/\b[a-zA-Z0-9]{15}(?:[a-zA-Z0-9]{3})?\b/g))].join(
        "\n",
      ) || "No candidate IDs.",
  );
  transform(
    "Salesforce",
    "Apex Log Viewer",
    "Filter a debug log down to user messages and exceptions.",
    (s) => {
      const log = lines(s), limits = [], events = [], messages = [];
      let failures = 0;
      for (const line of log) {
        const m = line.match(/^\s*([^:|]+):\s*(\d+)\s+out of\s+(\d+)/i);
        if (m && Number(m[3])) limits.push(m[1]+" · "+m[2]+"/"+m[3]+" ("+Math.round(100*m[2]/m[3])+"%)");
        if (/\|(EXCEPTION_THROWN|FATAL_ERROR)\|/.test(line)) failures++;
        if (/\|(USER_DEBUG|EXCEPTION_THROWN|FATAL_ERROR)\|/.test(line)) messages.push(line);
        if (/\|(METHOD_ENTRY|METHOD_EXIT|SOQL_EXECUTE_BEGIN|SOQL_EXECUTE_END|DML_BEGIN|DML_END)\|/.test(line)) events.push(line);
      }
      return ["Exception events · "+failures,...messages,
        limits.length?"Governor usage":"",...limits,
        events.length?"Execution timeline":"",...events].filter(Boolean).join("\n");
    },
  );
  transform(
    "Salesforce",
    "Custom Field Name Builder",
    "Suggest Salesforce custom field API names from labels, one per line.",
    (s) =>
      lines(s)
        .map((label) => {
          const stem = label
            .replace(/[^a-z0-9]+/gi, "_")
            .replace(/^_+|_+$/g, "");
          checkInput(stem, "Include English letters or digits in each label.");
          return (
            (/^\d/.test(stem) ? "Field_" + stem : stem)
              .slice(0, 40)
              .replace(/_+$/, "") + "__c"
          );
        })
        .join("\n"),
  );
  transform(
    "Developer",
    "JSON Path Explorer",
    "List leaf values with their bracket paths.",
    (s) => {
      const result = [];
      function visit(v, path) {
        if (v && typeof v === "object" && Object.keys(v).length)
          for (const [k, x] of Object.entries(v))
            visit(
              x,
              path + "[" + (Array.isArray(v) ? k : JSON.stringify(k)) + "]",
            );
        else result.push(path + " = " + JSON.stringify(v));
      }
      visit(JSON.parse(s), "$");
      return result.join("\n");
    },
  );
  transform(
    "Developer",
    "JSON to TypeScript",
    "Infer a type declaration from a sample JSON value.",
    (s) => {
      function type(v) {
        if (v === null) return "null";
        if (Array.isArray(v))
          return (
            "Array<" +
            ([...new Set(v.map(type))].join(" | ") || "unknown") +
            ">"
          );
        if (typeof v === "object")
          return (
            "{ " +
            Object.entries(v)
              .map(([k, x]) => JSON.stringify(k) + ": " + type(x))
              .join("; ") +
            " }"
          );
        return typeof v;
      }
      return "type Sample = " + type(JSON.parse(s)) + ";";
    },
  );
  transform(
    "Developer",
    "HTTP Headers to JSON",
    "Parse header lines and group repeated names.",
    (s) => {
      const data = Object.create(null);
      for (const row of lines(s)) {
        const i = row.indexOf(":");
        checkInput(i > 0, "Use Name: Value on each line.");
        const key = row.slice(0, i).trim().toLowerCase();
        (data[key] ??= []).push(row.slice(i + 1).trim());
      }
      return JSON.stringify(data, null, 2);
    },
  );
  transform(
    "Developer",
    "Unix Permissions",
    "Read a three-digit octal mode as owner, group and other permissions.",
    (s) => {
      checkInput(/^[0-7]{3}$/.test(s), "Use three digits from 0 to 7.");
      return [...s]
        .map(
          (v, i) =>
            ["Owner", "Group", "Other"][i] +
            " · " +
            (v & 4 ? "r" : "-") +
            (v & 2 ? "w" : "-") +
            (v & 1 ? "x" : "-"),
        )
        .join("\n");
    },
  );
  transform(
    "Developer",
    "Markdown Table Maker",
    "Convert spreadsheet cells pasted as tab-separated rows.",
    (s) => {
      const rows = s
        .split("\n")
        .map((l) => l.split("\t").map((v) => v.trim().replaceAll("|", "\\|")));
      checkInput(
        rows.every((r) => r.length === rows[0].length),
        "Each row needs the same number of cells.",
      );
      rows.splice(
        1,
        0,
        rows[0].map(() => "---"),
      );
      return rows.map((r) => "| " + r.join(" | ") + " |").join("\n");
    },
  );
  transform(
    "Text",
    "Email List Extractor",
    "Collect distinct email addresses from pasted text.",
    (s) =>
      [...new Set(s.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi))].join("\n") ||
      "No email addresses found.",
  );
  transform(
    "Text",
    "URL Extractor",
    "List unique HTTP and HTTPS links in a document.",
    (s) =>
      [
        ...new Set(
          (s.match(/https?:\/\/[^\s<>"']+/gi) || []).map((x) =>
            x.replace(/[.,;!?]+$/, ""),
          ),
        ),
      ].join("\n") || "No URLs found.",
  );
  transform(
    "Text",
    "Paragraph Formatter",
    "Join wrapped lines while keeping paragraph breaks.",
    (s) =>
      s
        .split(/\n\s*\n/)
        .map((p) => p.replace(/\s+/g, " "))
        .join("\n\n"),
  );
  transform(
    "Text",
    "Anagram Checker",
    "Compare two lines, ignoring spaces, punctuation and case.",
    (s) => {
      const a = lines(s).map((t) =>
        Array.from(
          t
            .normalize()
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]/gu, ""),
        )
          .sort()
          .join(""),
      );
      checkInput(
        a.length === 2 && a.every(Boolean),
        "Enter two words or phrases on separate lines.",
      );
      return a[0] === a[1] ? "Anagrams" : "Not anagrams";
    },
  );
  add(
    "Text",
    "List Comparison",
    "Find common and unique entries in two lists.",
    () =>
      setup(
        area +
          '<textarea id="second" aria-label="Second list" placeholder="Second list"></textarea>',
        {
          Compare: () => {
            const a = new Set(lines(input())),
              b = new Set(lines($("#second").value));
            show(
              "Both\n" +
                [...a].filter((x) => b.has(x)).join("\n") +
                "\n\nFirst only\n" +
                [...a].filter((x) => !b.has(x)).join("\n") +
                "\n\nSecond only\n" +
                [...b].filter((x) => !a.has(x)).join("\n"),
            );
          },
        },
      ),
  );
  add(
    "Productivity",
    "Business Days",
    "Count weekdays including both dates, excluding optional holidays.",
    () =>
      setup(
        field("From", "begin", "", "date") +
          field("Through", "until", "", "date") +
          '<textarea placeholder="Optional holidays, one YYYY-MM-DD per line" aria-label="Holidays"></textarea>',
        {
          Count: guarded(() => {
            const start = $("#begin").valueAsNumber,
              end = $("#until").valueAsNumber;
            checkInput(
              end >= start && end - start <= 36600 * 86400000,
              "Choose an ordered range up to 100 years.",
            );
            const holidays = new Set(lines(input()));
            let count = 0;
            for (let t = start; t <= end; t += 86400000) {
              const d = new Date(t);
              if (
                d.getUTCDay() % 6 &&
                !holidays.has(d.toISOString().slice(0, 10))
              )
                count++;
            }
            return count + " working days";
          }),
        },
      ),
  );
  add(
    "Calculators",
    "Weighted Average",
    "Enter one score and weight per line, separated by a comma.",
    () =>
      setup(area, {
        Calculate: guarded(() => {
          let total = 0,
            sum = 0;
          for (const line of lines(input())) {
            const pair = line.split(",");
            const [v, w] = pair.map(Number);
            checkInput(
              pair.length === 2 &&
                pair.every((x) => x.trim()) &&
                Number.isFinite(v) &&
                Number.isFinite(w) &&
                w >= 0,
              "Use score,weight with nonnegative weights.",
            );
            total += w;
            sum += v * w;
          }
          checkInput(total > 0, "Enter a positive total weight.");
          return Number((sum / total).toFixed(6));
        }),
      }),
  );
}

extraTools();advancedPDF();advancedImages();
}
