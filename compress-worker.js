// Process one bitmap at a time. The caller terminates this worker on cancellation.
importScripts("vendor/zip.js");
self.onmessage = async ({ data: files }) => {
  try {
    if (
      !self.createImageBitmap ||
      !self.OffscreenCanvas?.prototype.convertToBlob
    )
      return postMessage({ fallback: true });
    const zip = new JSZip();
    for (const [i, file] of files.entries()) {
      const image = await createImageBitmap(file);
      try {
        const scale = Math.min(1, 2048 / Math.max(image.width, image.height));
        const c = new OffscreenCanvas(
          Math.max(1, Math.round(image.width * scale)),
          Math.max(1, Math.round(image.height * scale)),
        );
        const ctx = c.getContext("2d");
        if (!ctx) return postMessage({ fallback: true });
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(image, 0, 0, c.width, c.height);
        const blob = await c.convertToBlob({
          type: "image/jpeg",
          quality: 0.74,
        });
        if (blob.type !== "image/jpeg") return postMessage({ fallback: true });
        zip.file("photo-" + (i + 1) + ".jpg", await blob.arrayBuffer());
        c.width = c.height = 0;
      } finally {
        image.close();
      }
      postMessage({ count: i + 1 });
    }
    postMessage({ blob: await zip.generateAsync({ type: "blob" }) });
  } catch {
    postMessage({
      error:
        "Unable to compress this batch. Check the images or try fewer files.",
    });
  }
};
