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
async function library(name,src){
  if(window[name])return window[name];
  const url="vendor/"+src+".js";
  await loadScript(url);
  if(!window[name]){
    loadScript.cache.delete(url);
    throw Error("Library unavailable. Reload and try again.");
  }
  return window[name];
}
function fileTask(html, label, fn) {
  let url,
    controller,
    active = true;
  const resetURL = () => {
    if (url) URL.revokeObjectURL(url);
    url = null;
  };
  function invalidate() {
    controller?.abort();
    resetURL();
    if (active) {
      $("#result").replaceChildren();
      show("");
    }
  }
  setup(html + '<div id="result"></div>', {
    [label]: async (e) => {
      const btn = e.currentTarget,
        result = $("#result");
      invalidate();
      controller = new AbortController();
      const { signal } = controller;
      btn.disabled = true;
      btn.setAttribute("aria-busy", "true");
      result.innerHTML =
        '<progress aria-label="Processing"></progress> <button>Cancel</button>';
      result.querySelector("button").onclick = render;
      const progress = (current, total, unit = "files") => {
        signal.throwIfAborted();
        const meter = result.querySelector("progress");
        meter.max = total;
        meter.value = current;
        show(
          current +
            " of " +
            total +
            " " +
            unit +
            (current === total ? " · Finishing…" : ""),
        );
      };
      const bytes = Array.from($("#work").querySelectorAll("input[type=file]"))
        .flatMap((el) => Array.from(el.files))
        .reduce((n, f) => n + f.size, 0);
      show("Processing…");
      try {
        const [blob, name, preview] = await fn({ signal, progress });
        if (!active || signal.aborted) return;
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
        const next=new Map([["image-resizer","image-compressor"],["image-converter","image-resizer"],
          ["image-cropper","image-resizer"],["merge-pdf","pdf-compressor"]]).get(document.body.dataset.page);
        if(next)send15(result,next,()=>new File([blob],a.download,{type:blob.type}));
        show(
          (bytes ? Math.ceil(bytes / 1024) + " KB → " : "") +
            Math.ceil(blob.size / 1024) +
            " KB",
        );
      } catch (err) {
        if (!active || signal.aborted) return;
        result.replaceChildren();
        show(err.message || "Unable to open file.");
      } finally {
        btn.removeAttribute("aria-busy");
        btn.disabled = false;
      }
    },
  });
  for (const field of $("#work").querySelectorAll("input[type=file]"))
    field.addEventListener("change", invalidate);
  cleanup = () => {
    active = false;
    invalidate();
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
  preserveAlpha = false,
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
  if (!preserveAlpha) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
  }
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

function paintChanges172(preview,a,b){
  for (let i=0;i<Math.max(a.length,b.length) && i<500;i++) {
    for (const text of [a[i],b[i]]) {
      const cell = document.createElement("div");
      cell.textContent = (i+1)+"  "+(text??"—");
      cell.classList.toggle("different",a[i]!==b[i]);
      if(a[i]!==b[i]&&a[i]!=null&&b[i]!=null){
        const left=Array.from(a[i]),right=Array.from(b[i]),chars=text===a[i]?left:right;
        let start=0,end=0;
        const n=Math.min(left.length,right.length);
        while(start<n&&left[start]===right[start])start++;
        while(end<n-start&&left.at(-1-end)===right.at(-1-end))end++;
        const mark=document.createElement("mark");
        mark.textContent=chars.slice(start,chars.length-end).join("")||"▏";
        cell.replaceChildren((i+1)+"  "+chars.slice(0,start).join(""),mark,chars.slice(chars.length-end).join(""));
      }
      preview.append(cell);
    }
  }
}
