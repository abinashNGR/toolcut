export function openExtension(id) {
  let panel = $(".extension5");
  if (!panel) {
    panel = document.createElement("section");
    panel.className = "extension5";
    $(".workbar").before(panel);
  }
  if (id === "apex-review") {
    const src = input().replace(
      /\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'])*'/g,
      " ",
    );
    const patterns = {
      SOQL: /\[\s*select\b|\bdatabase\.(?:query|countQuery)\s*\(/gi,
      DML: /\b(?:insert|update|upsert|delete|undelete|merge)\s+\w+|\bdatabase\.(?:insert|update|upsert|delete|undelete|merge)\s*\(/gi,
      Callouts: /\.send\s*\(/gi,
      Queueables: /\bSystem\.enqueueJob\s*\(/gi,
    };
    return [
      "Static call sites only. Loops, branching and downstream automation affect actual usage.",
      ...Object.entries(patterns).map(([name, re]) => {
        const hits = [...src.matchAll(re)];
        return (
          name +
          " · " +
          hits.length +
          (hits.length
            ? " on lines " +
              hits
                .slice(0, 50)
                .map((h) => src.slice(0, h.index).split("\n").length)
                .join(", ")
            : "")
        );
      }),
    ].join("\n");
  }
  if (id === "flow-map") {
    panel.innerHTML =
      '<label>Second Flow XML<textarea id="nextFlow"></textarea></label><button>Compare versions</button><div class="diff9"></div>';
    const diff=panel.querySelector(".diff9");
    for(const field of [$("textarea"),$("#nextFlow")])field.addEventListener("input",()=>diff.replaceChildren());
    panel.querySelector("button").onclick = guarded(() => {
      diff.replaceChildren();
      function parse(s) {
        const root = new DOMParser().parseFromString(
          s,
          "application/xml",
        ).documentElement;
        checkInput(
          root.localName === "Flow" && !root.querySelector("parsererror"),
          "Enter two Flow XML documents.",
        );
        const m = new Map();
        for (const el of root.children) {
          const key =
            el.localName +
            " / " +
            (el.querySelector(":scope > name")?.textContent || "");
          m.set(
            key,
            (m.get(key) || "") +
              new XMLSerializer().serializeToString(el).replace(/>\s+</g, "><"),
          );
        }
        return m;
      }
      const a = parse(input()),
        b = parse(val("nextFlow"));
      const changed=[...new Set([...a.keys(), ...b.keys()])].filter(k=>a.get(k)!==b.get(k));
      const rows=map=>changed.slice(0,100).map(k=>map.get(k)?.slice(0,1500));
      paintChanges172(diff,rows(a),rows(b));
      return (
        changed.map(
            (k) =>
              (!a.has(k) ? "Added " : !b.has(k) ? "Removed " : "Changed ") + k,
          )
          .join("\n") || "No element changes"
      );
    });
    return "Paste the previous version above and the new version below. Preview shows the first 100 changed nodes, up to 1,500 characters per side.";
  }
  if (id === "deployment-manifest") {
    const text =
      "Deployment handover\n\nComponents\n" +
      input() +
      "\n\nValidation\n[ ] Review dependencies and permissions\n[ ] Validate in target org\n[ ] Run relevant Apex tests\n[ ] Verify affected user journeys\n\nRollback\n[ ] Capture current metadata before deployment\n[ ] Identify data changes requiring separate recovery";
    downloadBlob(new Blob([text], { type: "text/plain" }), "handover.txt");
    return text;
  }
  panel.innerHTML =
    "<h2>Document scanner</h2><p>Choose a photo above. Adjust the edges, straighten and enhance the page.</p>" +
    ["Left", "Right", "Top", "Bottom"]
      .map((x, i) => numeric(x + " crop %", "edge" + i, 2))
      .join("") +
    numeric("Straighten degrees", "angle5", 0) +
    choice("Finish", "finish5", ["Document", "Grayscale", "Color"]) +
    '<div class="deck5"><button>Process scan</button><button disabled>Save scan</button></div><canvas hidden></canvas>';
  const [go, saveScan] = panel.querySelectorAll("button"),
    c = panel.querySelector("canvas");
  panel.oninput = () => (saveScan.disabled = true);
  const file = $("#work input[type=file]");
  file.addEventListener("change", panel.oninput);
  go.onclick = runAsync(async () => {
    const source = file.files[0];
    checkInput(source, "Choose a photo above.");
    saveScan.disabled = true;
    const edges = [0, 1, 2, 3].map((i) => integer("edge" + i, 0, 49)),
      angle = Number(val("angle5"));
    checkInput(
      Number.isFinite(angle) && Math.abs(angle) <= 180,
      "Use an angle between -180 and 180.",
    );
    const image = await createImageBitmap(source);
    const worker = new Worker(new URL("./scan-worker.js", import.meta.url));
    try {
      const result = await new Promise((resolve, reject) => {
        worker.onmessage = (e) =>
          e.data.error ? reject(Error(e.data.error)) : resolve(e.data);
        worker.onerror = () => reject(Error("Could not process this photo."));
        worker.postMessage({ image, edges, angle, mode: val("finish5") }, [
          image,
        ]);
      });
      if (!c.isConnected || source !== file.files[0])
        return "Choose the current photo again.";
      c.width = result.width;
      c.height = result.height;
      c.getContext("2d").drawImage(result, 0, 0);
      result.close();
      c.hidden = false;
      saveScan.disabled = false;
      return "Scan ready";
    } finally {
      worker.terminate();
    }
  });
  saveScan.onclick = () => c.toBlob((blob) => downloadBlob(blob, "scan.png"));
  panel.scrollIntoView({ block: "nearest" });
  return "Adjust your scan below.";
}
