self.onmessage = ({ data: { image, edges, angle, mode } }) => {
  try {
    const [l, r, t, b] = edges.map((x) => x / 100);
    const w = image.width,
      h = image.height;
    if (w * h > 24000000) throw Error("Use photos under 24 megapixels.");
    const c = new OffscreenCanvas(
      Math.max(1, Math.round(w * (1 - l - r))),
      Math.max(1, Math.round(h * (1 - t - b))),
    );
    const ctx = c.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.translate(w * (0.5 - l), h * (0.5 - t));
    ctx.rotate((angle * Math.PI) / 180);
    ctx.drawImage(image, -w / 2, -h / 2);
    if (mode !== "Color") {
      const pixels = ctx.getImageData(0, 0, c.width, c.height),
        d = pixels.data;
      for (let i = 0; i < d.length; i += 4) {
        const gray = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        d[i] =
          d[i + 1] =
          d[i + 2] =
            mode === "Document" ? (gray - 135) * 1.9 + 145 : gray;
      }
      ctx.putImageData(pixels, 0, 0);
    }
    const result = c.transferToImageBitmap();
    postMessage(result, [result]);
  } catch (e) {
    postMessage({ error: e.message });
  } finally {
    image.close();
  }
};
