function field(label, id, value = "", type = "text") {
  return (
    "<label>" +
    label +
    '<input id="' +
    id +
    '" type="' +
    type +
    '" value="' +
    value +
    '" step="any"></label>'
  );
}
const val = (id) => $("#" + id).value.trim();
function choice(label, id, options) {
  return (
    "<label>" +
    label +
    '<select id="' +
    id +
    '">' +
    options.map((x) => "<option>" + x + "</option>").join("") +
    "</select></label>"
  );
}
function guarded(fn) {
  return () => {
    try {
      show(fn());
    } catch (e) {
      show(e.message || "Invalid input");
    }
  };
}
function checkInput(condition, message = "Check your input.") {
  if (!condition) throw Error(message);
}
function integer(id, min, max) {
  const n = $("#" + id).valueAsNumber;
  checkInput(
    Number.isInteger(n) && n >= min && n <= max,
    "Enter a whole number from " + min + " to " + max + ".",
  );
  return n;
}
const numeric = (label, id, value) => field(label, id, value, "number");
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
      result.innerHTML =
        '<progress aria-label="Processing"></progress> <button>Cancel</button>';
      result.querySelector("button").onclick = render;
      const bytes = Array.from($("#work").querySelectorAll("input[type=file]"))
        .flatMap((el) => Array.from(el.files))
        .reduce((n, f) => n + f.size, 0);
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
        result.replaceChildren();
        const rename = document.createElement("button");
        rename.textContent = "Rename file";
        rename.onclick = () => {
          const ext = name.match(/\.[^.]+$/)?.[0] || "";
          const value = prompt(
            "File name without extension",
            a.download.slice(0, a.download.length - ext.length),
          )?.trim();
          if (value) {
            a.download = value.replace(/[\\/:*?"<>|]/g, "_") + ext;
            a.textContent = "Download " + a.download;
          }
        };
        if (preview) result.append(preview);
        result.append(a, rename);
        show(
          (bytes ? Math.ceil(bytes / 1024) + " KB → " : "") +
            Math.ceil(blob.size / 1024) +
            " KB",
        );
      } catch (err) {
        if (active) result.replaceChildren();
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
const xmlSafe = (s) =>
  String(s)
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function checklist(key, tasks) {
  setup('<div id="tasks"></div>', {
    "Clear checks": () => {
      save(key, []);
      render();
    },
  });
  const checked = new Set(read(key, []));
  tasks.forEach((task, i) => {
    const label = document.createElement("label"),
      box = document.createElement("input");
    box.type = "checkbox";
    box.checked = checked.has(i);
    box.onchange = () => {
      if (box.checked) checked.add(i);
      else checked.delete(i);
      save(key, [...checked]);
      show(checked.size + " / " + tasks.length + " complete");
    };
    label.append(task, box);
    $("#tasks").append(label);
  });
}
