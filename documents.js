export function register(add, games) {
  const pdfSource =
    '<input aria-label="PDF" type="file" accept="application/pdf">';
  const photoSource =
    '<input aria-label="Photo" type="file" accept="image/png,image/jpeg,image/webp">';
  function selectedFile(id = "#work input[type=file]") {
    const file = $(id).files[0];
    checkInput(file, "Choose a file first.");
    return file;
  }
  async function office(rows, word) {
    const Zip = await library("JSZip", "zip"),
      zip = new Zip();
    const ns = "http://schemas.openxmlformats.org/",
      rel = ns + "officeDocument/2006/relationships",
      mime =
        "application/vnd.openxmlformats-officedocument." +
        (word ? "wordprocessingml.document" : "spreadsheetml.sheet");
    const part = word ? "word/document.xml" : "xl/workbook.xml";
    function relationship(path, type) {
      return (
        '<Relationships xmlns="' +
        ns +
        'package/2006/relationships"><Relationship Id="rId1" Type="' +
        rel +
        "/" +
        type +
        '" Target="' +
        path +
        '"/></Relationships>'
      );
    }
    zip.file("_rels/.rels", relationship(part, "officeDocument"));
    zip.file(
      "[Content_Types].xml",
      '<Types xmlns="' +
        ns +
        'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/' +
        part +
        '" ContentType="' +
        mime +
        '.main+xml"/>' +
        (word
          ? ""
          : '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>') +
        "</Types>",
    );
    if (word)
      zip.file(
        part,
        '<w:document xmlns:w="' +
          ns +
          'wordprocessingml/2006/main"><w:body>' +
          rows
            .map(
              (r) =>
                "<w:p><w:r><w:t>" + xmlSafe(r.join(" ")) + "</w:t></w:r></w:p>",
            )
            .join("") +
          "</w:body></w:document>",
      );
    else {
      const sheet = ns + "spreadsheetml/2006/main";
      zip.file(
        part,
        '<workbook xmlns="' +
          sheet +
          '" xmlns:r="' +
          rel +
          '"><sheets><sheet name="Extracted" sheetId="1" r:id="rId1"/></sheets></workbook>',
      );
      zip.file(
        "xl/_rels/workbook.xml.rels",
        relationship("worksheets/sheet1.xml", "worksheet"),
      );
      zip.file(
        "xl/worksheets/sheet1.xml",
        '<worksheet xmlns="' +
          sheet +
          '"><sheetData>' +
          rows
            .map(
              (r, i) =>
                '<row r="' +
                (i + 1) +
                '">' +
                r
                  .map(
                    (x) =>
                      '<c t="inlineStr"><is><t>' + xmlSafe(x) + "</t></is></c>",
                  )
                  .join("") +
                "</row>",
            )
            .join("") +
          "</sheetData></worksheet>",
      );
    }
    return [
      await zip.generateAsync({ type: "blob", mimeType: mime }),
      "extracted." + (word ? "docx" : "xlsx"),
    ];
  }
  function registerDocuments() {
    const page = numeric("Page", "pageNo", 1);
    add(
      "PDF",
      "PDF Viewer",
      "Preview a page by number at your preferred zoom.",
      () =>
        setup(
          pdfSource +
            page +
            numeric("Zoom (%)", "zoom", 125) +
            '<div id="sheet"></div>',
          {
            View: runAsync(() =>
              withPDF(async (doc) => {
                const p = await doc.getPage(integer("pageNo", 1, doc.numPages));
                $("#sheet").replaceChildren(
                  await raster(p, integer("zoom", 25, 300) / 100),
                );
                return doc.numPages + " pages";
              }),
            ),
          },
        ),
    );
    add(
      "PDF",
      "PDF Text Extractor",
      "Read selectable text from every page.",
      () =>
        setup(pdfSource, {
          Extract: runAsync(() =>
            withPDF(async (doc) =>
              (await pdfRows(doc)).map((r) => r.join(" ")).join("\n"),
            ),
          ),
        }),
    );
    for (const word of [true, false])
      add(
        "PDF",
        word ? "PDF to Word" : "PDF to Excel",
        word
          ? "Export selectable text as DOCX paragraphs without the original layout."
          : "Export PDF text fragments to XLSX rows. Check column alignment after conversion.",
        () =>
          fileTask(pdfSource, "Convert", () =>
            withPDF(async (doc) => office(await pdfRows(doc), word)),
          ),
      );
    add("PDF", "PDF to JPG", "Export a selected page as a JPEG image.", () =>
      fileTask(pdfSource + page, "Export JPG", () =>
        withPDF(async (doc) => {
          const c = await raster(
            await doc.getPage(integer("pageNo", 1, doc.numPages)),
            2,
          );
          return [await canvasBlob(c, "image/jpeg"), "page.jpg", c];
        }),
      ),
    );
    add(
      "PDF",
      "PDF Compressor",
      "Rebuild a smaller image-based PDF. Text selection, links and forms are lost.",
      () =>
        fileTask(
          pdfSource + choice("Resolution","preset11",["Balanced","Small file","High detail"]) + numeric("JPEG quality (%)", "quality", 65),
          "Compress",
          async () => {
            const original = selectedFile(),
              quality = integer("quality", 10, 95), scale=[1.25,0.85,2][$("#preset11").selectedIndex];
            return withPDF(async (source) => {
              const { PDFDocument } = await library("PDFLib", "pdf-lib.min"),
                doc = await PDFDocument.create();
              for (let i = 1; i <= source.numPages; i++) {
                const p = await source.getPage(i),
                  v = p.getViewport({ scale: 1 }),
                  c = await raster(p, scale);
                const blob = await new Promise((resolve) =>
                  c.toBlob(resolve, "image/jpeg", quality / 100),
                );
                const pic = await doc.embedJpg(await blob.arrayBuffer());
                doc
                  .addPage([v.width, v.height])
                  .drawImage(pic, { width: v.width, height: v.height });
                p.cleanup();
              }
              const result = new Blob([await doc.save()], {
                type: "application/pdf",
              });
              return result.size < original.size
                ? [result, "compressed.pdf"]
                : [original, "original-already-smaller.pdf"];
            });
          },
        ),
    );
    for (const sig of [true, false])
      add(
        "PDF",
        sig ? "PDF Signature" : "PDF Annotation",
        sig
          ? "Place a signature image in the PDF. This is a visual mark only."
          : "Add a visible text note. Coordinates are points from the bottom left.",
        () =>
          fileTask(
            pdfSource +
              page +
              (sig
                ? '<label>Signature image<input id="sig" type="file" accept="image/png,image/jpeg"></label>'
                : field("Note", "note", "Checked")) +
              numeric("Left", "offsetX", 40) +
              numeric("Bottom", "offsetY", 50),
            "Apply",
            async () => {
              const file = selectedFile(),
                img = sig ? selectedFile("#sig") : null;
              const { PDFDocument, rgb } = await library(
                  "PDFLib",
                  "pdf-lib.min",
                ),
                doc = await PDFDocument.load(await file.arrayBuffer());
              const p = doc.getPage(
                  integer("pageNo", 1, doc.getPageCount()) - 1,
                ),
                x = integer("offsetX", 0, Math.floor(p.getWidth() - 20)),
                y = integer("offsetY", 0, Math.floor(p.getHeight() - 20));
              if (img) {
                const bytes = await img.arrayBuffer(),
                  pic =
                    img.type === "image/png"
                      ? await doc.embedPng(bytes)
                      : await doc.embedJpg(bytes);
                p.drawImage(pic, {
                  x,
                  y,
                  ...pic.scaleToFit(
                    Math.min(150, p.getWidth() - x),
                    Math.min(70, p.getHeight() - y),
                  ),
                });
              } else {
                checkInput(val("note"), "Enter a note.");
                p.drawText(val("note"), {
                  x,
                  y,
                  size: 12,
                  color: rgb(0.1, 0.15, 0.6),
                  maxWidth: p.getWidth() - x,
                });
              }
              return [
                new Blob([await doc.save()], { type: "application/pdf" }),
                "marked.pdf",
              ];
            },
          ),
      );
    add(
      "Images",
      "Image to Text",
      "Read English text using Tesseract OCR. The first run downloads a language model.",
      () =>
        setup(photoSource, {
          Read: runAsync(async () => {
            const file = selectedFile();
            await loadScript(cdn + "tesseract.js@5.1.1/dist/tesseract.min.js");
            const worker = await Tesseract.createWorker("eng", 1, {
              workerPath: cdn + "tesseract.js@5.1.1/dist/worker.min.js",
              corePath: cdn + "tesseract.js-core@5.1.1",
              langPath: cdn + "@tesseract.js-data/eng@1.0.0/4.0.0_best_int",
            });
            try {
              return (
                (await worker.recognize(file)).data.text.trim() ||
                "No text detected."
              );
            } finally {
              await worker.terminate();
            }
          }),
        }),
    );
    add(
      "Images",
      "Image to Base64",
      "Create a data URL for embedding in a web page.",
      () =>
        setup(photoSource, {
          Encode: runAsync(() => {
            const file = selectedFile();
            return new Promise((resolve, reject) => {
              const r = new FileReader();
              r.onload = () => resolve(r.result);
              r.onerror = () => reject(r.error);
              r.readAsDataURL(file);
            });
          }),
        }),
    );
    add(
      "Images",
      "Bulk Image Compressor",
      "Convert several photos to JPEG and download a ZIP.",
      () =>
        fileTask(
          photoSource.replace('type="file"', 'type="file" multiple'),
          "Compress",
          async ({ signal, progress }) => {
            selectedFile();
            const files = [...$("#work input").files];
            checkInput(
              files.length <= 100 &&
                files.reduce((bytes, f) => bytes + f.size, 0) <=
                  200 * 1024 * 1024,
              "Choose up to 100 images, 200 MB combined.",
            );
            if (window.Worker && window.OffscreenCanvas) {
              try {
                return await compressBatch(files, signal, progress);
              } catch (error) {
                if (signal.aborted || !error.fallback) throw error;
              }
            }
            const Zip = await library("JSZip", "zip"),
              zip = new Zip();
            for (const [i, file] of files.entries()) {
              signal.throwIfAborted();
              const img = await createImageBitmap(file);
              try {
                const scale = Math.min(
                    1,
                    2048 / Math.max(img.width, img.height),
                  ),
                  c = resize(
                    img,
                    Math.max(1, Math.round(img.width * scale)),
                    Math.max(1, Math.round(img.height * scale)),
                  );
                zip.file(
                  "photo-" + (i + 1) + ".jpg",
                  await new Promise((resolve) =>
                    c.toBlob(resolve, "image/jpeg", 0.74),
                  ),
                );
              } finally {
                img.close();
              }
              progress(i + 1, files.length);
            }
            return [await zip.generateAsync({ type: "blob" }), "photos.zip"];
          },
        ),
    );
    for (const [name, desc, params] of [
      [
        "AI Background Remover",
        "Isolate people in portraits with MediaPipe. Requires WebGL and a model download.",
        "",
      ],
      [
        "Photo Enhancer",
        "Adjust image contrast automatically from the brightness histogram.",
        "",
      ],
      [
        "Meme Generator",
        "Add outlined captions above and below your photo.",
        field("Top text", "upper", "WHEN IT WORKS") +
          field("Bottom text", "lower", "ON THE FIRST TRY"),
      ],
      [
        "Screenshot Beautifier",
        "Frame a screenshot with a gradient, shadows and browser controls.",
        field("Background", "paint", "#6241df", "color"),
      ],
      [
        "Image Comparison",
        "Compare two images side by side at the selected dividing line.",
        '<label>Second image<input id="after" type="file" accept="image/*"></label>' +
          numeric("Divider (%)", "divider", 50),
      ],
    ])
      add("Images", name, desc, () =>
        fileTask(photoSource + params, "Preview", async () => {
          const img = await createImageBitmap(selectedFile()),
            w = img.width,
            h = img.height;
          try {
            const c = resize(img, w, h),
              g = c.getContext("2d");
            if (name === "AI Background Remover") {
              const base =
                cdn + "@mediapipe/selfie_segmentation@0.1.1675465747/";
              await loadScript(base + "selfie_segmentation.js");
              const model = new SelfieSegmentation({
                locateFile: (f) => base + f,
              });
              model.setOptions({ modelSelection: 0 });
              model.onResults((r) => {
                g.globalCompositeOperation = "destination-in";
                g.drawImage(r.segmentationMask, 0, 0, w, h);
              });
              try {
                await model.send({ image: c });
              } finally {
                await model.close();
              }
            } else if (name === "Photo Enhancer") {
              const data = g.getImageData(0, 0, w, h),
                p = data.data,
                hist = new Uint32Array(256);
              for (let i = 0; i < p.length; i += 4)
                hist[
                  Math.round(0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2])
                ]++;
              let lo = 0,
                hi = 255,
                count = 0;
              while (count + hist[lo] < w * h * 0.01) count += hist[lo++];
              count = 0;
              while (count + hist[hi] < w * h * 0.01) count += hist[hi--];
              if (hi - lo > 10)
                for (let i = 0; i < p.length; i++)
                  if (i % 4 !== 3) p[i] = ((p[i] - lo) * 255) / (hi - lo);
              g.putImageData(data, 0, 0);
            } else if (name === "Meme Generator") {
              const size = Math.min(w / 10, h / 6);
              g.font = "900 " + size + "px sans-serif";
              g.fillStyle = "white";
              g.lineWidth = size * 0.1;
              g.textAlign = "center";
              for (const [text, y] of [
                [val("upper"), size],
                [val("lower"), h - size * 0.25],
              ]) {
                g.strokeText(text, w / 2, y, w * 0.92);
                g.fillText(text, w / 2, y, w * 0.92);
              }
            } else if (name === "Screenshot Beautifier") {
              c.width = w + 120;
              c.height = h + 150;
              const fill = g.createLinearGradient(0, 0, c.width, c.height);
              fill.addColorStop(0, val("paint"));
              fill.addColorStop(1, "#8bf2db");
              g.fillStyle = fill;
              g.fillRect(0, 0, c.width, c.height);
              g.shadowBlur = 30;
              g.shadowColor = "#20103d80";
              g.fillStyle = "#fff";
              g.beginPath();
              g.roundRect(60, 60, w, h + 30, 12);
              g.fill();
              g.shadowBlur = 0;
              g.clip();
              g.drawImage(img, 60, 90);
              ["#ff7474", "#ffbe38", "#35bd88"].forEach((x, i) => {
                g.fillStyle = x;
                g.beginPath();
                g.arc(76 + 16 * i, 75, 5, 0, 7);
                g.fill();
              });
            } else {
              const x = (w * integer("divider", 0, 100)) / 100,
                second = await createImageBitmap(selectedFile("#after"));
              g.beginPath();
              g.rect(x, 0, w - x, h);
              g.clip();
              g.drawImage(second, 0, 0, w, h);
              second.close();
              g.fillStyle = "white";
              g.fillRect(x, 0, 2, h);
            }
            return [await canvasBlob(c), "edited.png", c];
          } finally {
            img.close();
          }
        }),
      );
  }

  registerDocuments();
}

export async function withPDF(
  fn,
  file = document.querySelector("#work input[type=file]").files[0],
) {
  checkInput(file, "Choose a PDF first.");
  const base = cdn + "pdfjs-dist@4.10.38/";
  const pdf = await import(base + "build/pdf.min.mjs");
  pdf.GlobalWorkerOptions.workerSrc = base + "build/pdf.worker.min.mjs";
  const doc = await pdf.getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
    cMapUrl: base + "cmaps/",
    cMapPacked: true,
    standardFontDataUrl: base + "standard_fonts/",
  }).promise;
  try {
    return await fn(doc);
  } finally {
    await doc.destroy();
  }
}
export async function raster(page, scale) {
  const v = page.getViewport({ scale });
  checkInput(
    v.width * v.height < 24000000,
    "This page is too large. Reduce scale.",
  );
  const c = document.createElement("canvas");
  c.width = Math.ceil(v.width);
  c.height = Math.ceil(v.height);
  await page.render({ canvasContext: c.getContext("2d"), viewport: v }).promise;
  return c;
}
export async function pdfRows(doc) {
  const rows = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i),
      { items } = await page.getTextContent();
    let y,
      line = [];
    for (const item of items) {
      if (!item.str?.trim()) continue;
      if (line.length && Math.abs(y - item.transform[5]) > 3) {
        rows.push(line);
        line = [];
      }
      y = item.transform[5];
      line.push(item.str.trim());
    }
    if (line.length) rows.push(line);
    page.cleanup();
  }
  checkInput(
    rows.length,
    "No selectable text found. Use PDF to JPG followed by Image to Text for scans.",
  );
  return rows;
}

function compressBatch(files, signal, progress) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    let worker;
    const fallback = () =>
      finish(
        reject,
        Object.assign(new Error("Worker unavailable"), { fallback: true }),
      );
    const abort = () => finish(reject, signal.reason);
    function finish(done, value) {
      worker?.terminate();
      signal.removeEventListener("abort", abort);
      done(value);
    }
    try {
      worker = new Worker(new URL("compress-worker.js", document.baseURI));
    } catch {
      return fallback();
    }
    signal.addEventListener("abort", abort, { once: true });
    worker.onerror = (e) => {
      e.preventDefault();
      fallback();
    };
    worker.onmessage = ({ data }) => {
      if (data.fallback) return fallback();
      if (data.error) return finish(reject, Error(data.error));
      if (data.blob) return finish(resolve, [data.blob, "photos.zip"]);
      progress(data.count, files.length);
    };
    worker.postMessage(files);
  });
}
