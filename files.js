function library(name, src) {
  if (window[name]) return Promise.resolve(window[name]);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "vendor/" + src + ".js";
    script.onload = () => resolve(window[name]);
    script.onerror = () =>
      reject(Error("Could not load the library. Retry when connected."));
    document.head.append(script);
  });
}
function fileTask(html, label, fn) {
  let url,
    active = true;
  setup(html + '<div id="result"></div>', {
    [label]: async (e) => {
      const btn = e.currentTarget,
        result = $("#result");
      btn.disabled = true;
      result.replaceChildren();
      show("Processing…");
      try {
        const [blob, name, preview] = await fn();
        if (!active) return;
        if (!blob) throw Error("Unable to create the file.");
        if (url) URL.revokeObjectURL(url);
        const a = document.createElement("a");
        a.download = name;
        a.href = url = URL.createObjectURL(blob);
        a.textContent = "Download " + name;
        if (preview) result.append(preview);
        result.append(a);
        show(Math.ceil(blob.size / 1024) + " KB");
      } catch (err) {
        if (active) show(err.message || "Unable to open file.");
      } finally {
        btn.disabled = false;
      }
    },
  });
  cleanup = () => {
    active = false;
    if (url) URL.revokeObjectURL(url);
  };
}
const canvasBlob = (c, type = "image/png") =>
  new Promise((resolve) => c.toBlob(resolve, type, 0.95));
function resize(
  image,
  w,
  h,
  x = 0,
  y = 0,
  width = image.width,
  height = image.height,
) {
  if (
    ![w, h].every((n) => Number.isInteger(n) && n > 0 && n <= 12000) ||
    w * h > 25000000
  )
    throw Error("Use positive dimensions up to 12,000 px and 25 megapixels.");
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(image, x, y, width, height, 0, 0, w, h);
  return c;
}
function registerFiles() {
  add("Utilities", "QR Generator", "Turn text or a link into a PNG", () =>
    fileTask(area, "Create QR", async () => {
      const text = input();
      if (!text.trim()) throw Error("Enter text or a link.");
      const qr = await library("qrcode", "qrcode");
      qr.stringToBytes = qr.stringToBytesFuncs["UTF-8"];
      const code = qr(0, "M");
      code.addData(text);
      try {
        code.make();
      } catch {
        throw Error("Shorten the text and try again.");
      }
      const size = code.getModuleCount(),
        c = document.createElement("canvas"),
        ctx = c.getContext("2d");
      c.width = c.height = (size + 8) * 6;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = "black";
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++)
          if (code.isDark(y, x)) ctx.fillRect((x + 4) * 6, (y + 4) * 6, 6, 6);
      return [await canvasBlob(c), "qr.png", c];
    }),
  );
  const imageInput =
    '<input type="file" aria-label="Image" accept="image/jpeg,image/png,image/webp">';
  for (const [name, desc, params] of [
    [
      "Image Resizer",
      "Set output dimensions in pixels",
      field("Width", "w", 800, "number") + field("Height", "h", 600, "number"),
    ],
    [
      "Image Cropper",
      "Choose a rectangle in pixels from the top left",
      field("Left", "x", 0, "number") +
        field("Top", "y", 0, "number") +
        field("Width", "w", 200, "number") +
        field("Height", "h", 200, "number"),
    ],
    [
      "Image Converter",
      "Convert images with a white background",
      choice("Format", "format", ["PNG", "JPEG", "WEBP"]),
    ],
    [
      "Passport Photo Maker",
      "Center crop to 35 × 45 mm at 300 dpi (413 × 531 px). Check local requirements.",
      "",
    ],
  ])
    add("Images", name, desc, () => {
      fileTask(imageInput + params, "Preview", async () => {
        const file = $("[type=file]").files[0];
        if (!file) throw Error("Choose a photo.");
        const fmt = $("#format") ? val("format").toLowerCase() : "png";
        const w = $("#w")?.valueAsNumber,
          h = $("#h")?.valueAsNumber,
          x = $("#x")?.valueAsNumber,
          y = $("#y")?.valueAsNumber;
        const img = await createImageBitmap(file);
        try {
          let c;
          if (name === "Image Cropper") {
            if (
              ![x, y].every((n) => Number.isInteger(n) && n >= 0) ||
              x + w > img.width ||
              y + h > img.height
            )
              throw Error(
                "Stay within " + img.width + " × " + img.height + " px.",
              );
            c = resize(img, w, h, x, y, w, h);
          } else if (name === "Passport Photo Maker") {
            const scale = Math.min(img.width / 413, img.height / 531);
            c = resize(
              img,
              413,
              531,
              (img.width - scale * 413) / 2,
              (img.height - scale * 531) / 2,
              scale * 413,
              scale * 531,
            );
          } else c = resize(img, w ?? img.width, h ?? img.height);
          const blob = await canvasBlob(c, "image/" + fmt);
          return [blob, "photo." + blob.type.split("/")[1], c];
        } finally {
          img.close();
        }
      });
    });
  for (const [name, desc] of [
    ["Merge PDF", "Combine PDFs in file list order"],
    ["Split PDF", "Extract a range into a new PDF"],
    ["Rotate PDF", "Rotate every page clockwise"],
    ["Image to PDF", "Make one PDF page per image"],
  ]) {
    const images = name === "Image to PDF",
      merge = name === "Merge PDF",
      split = name === "Split PDF";
    add("PDF", name, desc, () =>
      fileTask(
        '<input aria-label="Files" type="file" ' +
          (images || merge ? "multiple " : "") +
          'accept="' +
          (images ? "image/jpeg,image/png,image/webp" : "application/pdf") +
          '">' +
          (split
            ? field("From page", "start", 1, "number") +
              field("Through page", "end", 1, "number")
            : name === "Rotate PDF"
              ? choice("Degrees", "degrees", [90, 180, 270])
              : ""),
        "Create PDF",
        async () => {
          const files = Array.from($("[type=file]").files);
          if (files.length < (merge ? 2 : 1))
            throw Error(merge ? "Select at least two PDFs." : "Choose a file.");
          const start = Number($("#start")?.value),
            end = Number($("#end")?.value),
            rotation = Number($("#degrees")?.value);
          const { PDFDocument, degrees } = await library(
            "PDFLib",
            "pdf-lib.min",
          );
          const doc = await PDFDocument.create();
          for (const file of files) {
            if (images) {
              const img = await createImageBitmap(file);
              const c = resize(img, img.width, img.height);
              img.close();
              const photo = await doc.embedJpg(
                await (await canvasBlob(c, "image/jpeg")).arrayBuffer(),
              );
              doc.addPage([photo.width, photo.height]).drawImage(photo);
              continue;
            }
            const source = await PDFDocument.load(await file.arrayBuffer());
            if (
              split &&
              (!Number.isInteger(start) ||
                !Number.isInteger(end) ||
                start < 1 ||
                end < start ||
                end > source.getPageCount())
            )
              throw Error(
                "Choose a range within pages 1–" + source.getPageCount(),
              );
            const indices = source.getPageIndices();
            const pages = await doc.copyPages(
              source,
              split ? indices.slice(start - 1, end) : indices,
            );
            for (const page of pages) {
              if (rotation)
                page.setRotation(
                  degrees((page.getRotation().angle + rotation) % 360),
                );
              doc.addPage(page);
            }
          }
          return [
            new Blob([await doc.save()], { type: "application/pdf" }),
            "toolcut.pdf",
          ];
        },
      ),
    );
  }
}
