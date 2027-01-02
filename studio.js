import { withPDF, pdfRows, raster } from "./documents.js";
export function register(add) {
  const picker = (accept, multi = false) =>
    '<input type="file" aria-label="Source files" accept="' +
    accept +
    '" ' +
    (multi ? "multiple" : "") +
    ">";
  const files = () => {
    const fs = Array.from($("#work input[type=file]").files);
    checkInput(
      fs.length && fs.reduce((n, f) => n + f.size, 0) < 105000000,
      "Choose files under 100 MB combined.",
    );
    return fs;
  };
  const tool = (name, desc, html, fn) =>
    add("Studio", name, desc, () =>
      fileTask(html, "Create", (task) => fn(files(), task)),
    );
  const pdf = picker(".pdf");
  tool(
    "PDF to PowerPoint",
    "Create one image slide per page, up to 30 pages.",
    pdf,
    async ([file], { signal, progress }) => {
      await loadScript(cdn + "pptxgenjs@3.12.0/dist/pptxgen.bundle.js");
      signal.throwIfAborted();
      return withPDF(async (doc) => {
        checkInput(doc.numPages <= 30, "Choose up to 30 pages.");
        const deck = new PptxGenJS();
        deck.layout = "LAYOUT_WIDE";
        for (let i = 1; i <= doc.numPages; i++) {
          signal.throwIfAborted();
          const page = await doc.getPage(i),
            c = await raster(page, 1.4),
            scale = Math.min(13.33 / c.width, 7.5 / c.height),
            w = c.width * scale,
            h = c.height * scale;
          deck.addSlide().addImage({
            data: c.toDataURL("image/jpeg", 0.86),
            x: (13.33 - w) / 2,
            y: (7.5 - h) / 2,
            w,
            h,
          });
          c.width = c.height = 0;
          page.cleanup();
          progress(i, doc.numPages, "pages");
        }
        return [await deck.write({ outputType: "blob" }), "slides.pptx"];
      }, file);
    },
  );
  tool(
    "Scanned PDF OCR",
    "Extract English text from up to ten scanned pages.",
    pdf+choice("OCR output","ocr18",["Text","Searchable PDF"]),
    async ([file], { signal, progress }) =>
      withPDF(async (doc) => {
        const searchable=val("ocr18")==="Searchable PDF";
        const out=searchable?await (await library("PDFLib","pdf-lib.min")).PDFDocument.create():null;
        checkInput(doc.numPages <= 10, "Split into batches of ten pages.");
        await loadScript(cdn + "tesseract.js@5.1.1/dist/tesseract.min.js");
        signal.throwIfAborted();
        const worker = await Tesseract.createWorker("eng", 1, {
          workerPath: cdn + "tesseract.js@5.1.1/dist/worker.min.js",
          corePath: cdn + "tesseract.js-core@5.1.1",
          langPath: cdn + "@tesseract.js-data/eng@1.0.0/4.0.0_best_int",
        });
        try {
          const rows = [];
          for (let n = 1; n <= doc.numPages; n++) {
            signal.throwIfAborted();
            const page = await doc.getPage(n),
              canvas = await raster(page, 2);
            try {
              signal.throwIfAborted();
              const result=(await worker.recognize(canvas)).data;
              rows.push(result.text);
              if(out){
                const dest=out.addPage([canvas.width/2,canvas.height/2]);
                for(const {text,bbox} of result.words||[]){
                  const clean=text.replace(/[^\x20-\x7e]/g,"");
                  if(clean)dest.drawText(clean,{x:bbox.x0/2,y:(canvas.height-bbox.y1)/2,size:Math.max(2,(bbox.y1-bbox.y0)*.48),opacity:0});
                }
                const jpg=await new Promise(r=>canvas.toBlob(r,"image/jpeg",.88));
                dest.drawImage(await out.embedJpg(await jpg.arrayBuffer()),{x:0,y:0,width:canvas.width/2,height:canvas.height/2});
              }
            } finally {
              canvas.width = canvas.height = 0;
              page.cleanup();
            }
            progress(n, doc.numPages, "pages");
          }
          if(out)return [new Blob([await out.save()],{type:"application/pdf"}),"searchable.pdf"];
          return [new Blob([rows.join("\n\n")]), "scanned.txt"];
        } finally {
          await worker.terminate();
        }
      }, file),
  );
  async function office(file, word, selected, listOnly = false) {
    checkInput(file.size <= 25000000,"Use a document under 25 MB.");
    const Zip = await library("JSZip", "zip"),
      zip = await Zip.loadAsync(file);
    async function xml(path) {
      const f = zip.file(path);
      checkInput(f, "Missing " + path);
      const doc = new DOMParser().parseFromString(
        await f.async("string"),
        "application/xml",
      );
      checkInput(!doc.querySelector("parsererror"), "Invalid document");
      return doc;
    }
    const tags = (doc, name) =>
      Array.from(doc.getElementsByTagNameNS("*", name));
    if (word)
      return tags(await xml("word/document.xml"), "p").map((p) =>
        tags(p, "t")
          .map((t) => t.textContent)
          .join(""),
      );
    const paths = Object.keys(zip.files).filter(x=>/^xl\/worksheets\/sheet\d+\.xml$/.test(x)).sort((a,b)=>a.localeCompare(b,"en",{numeric:true}));
    checkInput(paths.length,"No worksheet XML found.");
    if (listOnly) return paths;
    const table = zip.file("xl/sharedStrings.xml")
      ? tags(await xml("xl/sharedStrings.xml"), "si").map((t) => t.textContent)
      : [];
    const rows = Object.create(null);
    for (const cell of tags(await xml(selected || paths[0]), "c")) {
      const ref = cell.getAttribute("r"),
        type = cell.getAttribute("t") || "n";
      const formula = tags(cell, "f")[0],
        v = tags(cell, "v")[0]?.textContent;
      let value = v ?? null;
      if (type === "s") {
        checkInput(
          v != null && /^\d+$/.test(v) && Number(v) < table.length,
          "Invalid shared string at " + ref,
        );
        value = table[Number(v)];
      }
      if (type === "inlineStr")
        value = tags(cell, "t")
          .map((t) => t.textContent)
          .join("");
      const kind = ["inlineStr", "s", "str"].includes(type) ? "text" : type;
      rows[ref] = JSON.stringify([
        kind,
        value,
        formula?.textContent ?? null,
        formula?.getAttribute("si") ?? null,
      ]);
    }
    return rows;
  }
  function display(value, ext) {
    if (value === undefined) return "—";
    if (ext !== "xlsx") return value;
    const [kind, stored, formula, shared] = JSON.parse(value);
    const result =
      stored === null
        ? "no cached value"
        : kind === "text"
          ? JSON.stringify(stored)
          : kind === "b"
            ? stored === "1"
              ? "TRUE"
              : "FALSE"
            : stored;
    return formula === null
      ? result
      : "=" +
          formula +
          (shared === null ? "" : " [shared " + shared + "]") +
          " (cached " +
          result +
          ")";
  }
  for (const [name, ext, desc] of [
    ["Compare PDFs", "pdf", "selectable text lines"],
    ["Compare Word", "docx", "paragraph text"],
    ["Compare Excel", "xlsx", "cell contents in sheet1.xml"],
  ]) {
    add(
      "Studio",
      name,
      "Select two files to compare " + desc + ". Formatting is ignored.",
      () => {
        setup(picker("." + ext, true), {
          Compare: runAsync(async () => {
            const fs = files();
            checkInput(fs.length === 2, "Select exactly two files.");
            const [a, b] = await Promise.all(
              fs.map((f) =>
                ext === "pdf"
                  ? withPDF(
                      async (d) => (await pdfRows(d)).map((x) => x.join(" ")),
                      f,
                    )
                  : office(f, ext === "docx"),
              ),
            );
            if(ext==="xlsx"){
              const host=$("#excel18");
              if(host){
                host.replaceChildren();
                const changes=[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k]).map(k=>[k,display(a[k],ext),display(b[k],ext)]);
                const btn=document.createElement("button");btn.textContent="Download differences";
                btn.onclick=()=>downloadBlob(new Blob([JSON.stringify(changes.map(([cell,before,after])=>({cell,before,after})),null,2)],{type:"application/json"}),"differences.json");
                host.append(btn);
                for(const [cell,before,after] of changes.slice(0,100)){
                  const line=document.createElement("p"),old=document.createElement("del"),next=document.createElement("mark");
                  old.textContent=before;next.textContent=after;line.append(cell+" ",old," → ",next);host.append(line);
                }
              }
            }
            return (
              [...new Set([...Object.keys(a), ...Object.keys(b)])]
                .filter((k) => a[k] !== b[k])
                .map(
                  (k) =>
                    (ext === "xlsx" ? k : Number(k) + 1) +
                    " · " +
                    display(a[k], ext) +
                    " → " +
                    display(b[k], ext),
                )
                .join("\n") || "No differences in extracted content."
            );
          }),
        });
        if (ext !== "xlsx") return;
        const report=document.createElement("div");
        report.id="excel18";
        $("#work").append(report);
        $("#work input[type=file]").addEventListener("change",()=>report.replaceChildren());
        const view = document.createElement("details");
        view.innerHTML = '<summary>Explore a workbook</summary><p>Select one file above. Sheets use internal XML names. Formula results are cached, not recalculated.</p><button>List sheets</button><label>Worksheet<select aria-label="Worksheet"></select></label>'+field("Find cells","find9")+choice("Order","by9",["File order","Value ascending","Value descending"])+'<pre></pre>';
        $("#work").append(view);
        const list = view.querySelector("select"), preview = view.querySelector("pre");
        let data=[], revision=0;
        const inspect=document.createElement("div");
        inspect.className="review173";
        inspect.innerHTML='<label>First column<input value="A" maxlength="3"></label><label>Second column<input value="B" maxlength="3"></label><button>Compare columns</button><pre></pre>';
        view.append(inspect);
        inspect.querySelector("button").onclick=()=>{
          const [left,right]=[...inspect.querySelectorAll("input")].map(n=>n.value.trim().toUpperCase());
          const report=inspect.lastChild;
          if(!data.length||![left,right].every(k=>/^[A-Z]{1,3}$/.test(k)))return report.textContent="Load a worksheet and enter column letters.";
          const rows=new Map(),seen=new Map(),duplicates=[],changed=[];
          for(const [cell,value] of data){
            const m=cell.match(/^([A-Z]+)(\d+)$/);
            if(!m||![left,right].includes(m[1]))continue;
            if(!rows.has(m[2]))rows.set(m[2],new Map());
            rows.get(m[2]).set(m[1],value);
            if(value!==""){
              const key=m[1]+":"+value;
              if(seen.has(key))duplicates.push(seen.get(key)+" and "+cell);
              else seen.set(key,cell);
            }
          }
          for(const [n,row] of rows)if(row.get(left)!==row.get(right))changed.push(n);
          report.textContent=rows.size?changed.length+" different rows · "+changed.slice(0,100).join(", ")+"\n"+duplicates.length+" duplicates within columns · "+duplicates.slice(0,100).join(", "):"No cells in these columns.";
        };
        inspect.oninput=()=>inspect.lastChild.textContent="";
        function displayRows() {
          const term = val("find9").toLowerCase();
          const found = data.filter(row=>row.join(" ").toLowerCase().includes(term));
          const direction = $("#by9").selectedIndex;
          if (direction) {
            const collator = new Intl.Collator("en",{numeric:true});
            found.sort((a,b)=>(direction===1?1:-1)*collator.compare(a[1],b[1]));
          }
          preview.textContent=found.length+" cells · showing up to 500\n"+found.slice(0,500).map(row=>row.join(" · ")).join("\n");
        }
        $("#find9").oninput=$("#by9").onchange=displayRows;
        async function loadSheet(){
          const token=++revision;
          data=[];
          inspect.lastChild.textContent="";
          preview.textContent="Reading worksheet…";
          try {
            const result=await office(files()[0],false,list.value);
            if(token!==revision) return;
            data=Object.entries(result).map(([key,v])=>[key,display(v,"xlsx")]);
            displayRows();
          } catch(e){if(token===revision) preview.textContent=e.message}
        }
        list.onchange=loadSheet;
        $("#work input[type=file]").addEventListener("change",()=>{
          revision++;
          list.replaceChildren();
          inspect.lastChild.textContent="";
          data=[];
          preview.textContent="";
        });
        view.querySelector("button").onclick=runAsync(async()=>{
          const token=++revision;
          checkInput(files().length===1,"Choose one workbook for exploration.");
          const paths=await office(files()[0],false,null,true);
          if(token!==revision) return;
          list.replaceChildren(...paths.map(path=>new Option(path.split("/").pop(),path)));
          await loadSheet();
        });
      },
    );
  }
  add(
    "Studio",
    "CSV Editor",
    "Load a CSV, edit cells and download a revised copy.",
    () => {
      let rows = [],
        version = 0;
      function clearSheet() {
        version++;
        rows = [];
        sheet.replaceChildren();
        saveCSV.disabled = true;
      }
      function drawSheet() {
          const table = document.createElement("table");
          rows.forEach((row, i) => {
            const tr = table.insertRow();
            row.forEach((v, j) => {
              const el = document.createElement("input");
              el.value = v;
              el.setAttribute(
                "aria-label",
                "Row " + (i + 1) + " column " + (j + 1),
              );
              el.oninput = () => (row[j] = el.value);
              tr.insertCell().append(el);
            });
          });
          sheet.replaceChildren(table);
      }
      setup(picker(".csv") + '<details><summary>Bulk edits</summary>'+field("Find literal text","findCsv9")+field("Replacement","replaceCsv9")+'<label><input type="checkbox" id="header9" checked> Protect first row</label></details><div id="sheet"></div>', {
        Load: runAsync(async () => {
          clearSheet();
          const ticket = version;
          const source = files()[0];
          await loadScript(cdn + "papaparse@5.5.3/papaparse.min.js");
          checkInput(source.size <= 2000000, "Use a CSV up to 2 MB.");
          const parsed = Papa.parse(await source.text(), {
            delimiter: ",",
            skipEmptyLines: true,
          });
          checkInput(
            !parsed.errors.length && parsed.data.flat().length <= 5000,
            "Use valid CSV up to 5000 cells.",
          );
          if (ticket !== version || !sheet.isConnected)
            return "Selection changed. Load again.";
          checkInput(parsed.data.length, "Choose a non-empty CSV.");
          rows = parsed.data;
          drawSheet();
          saveCSV.disabled = false;
          return rows.length + " rows";
        }),
        "Remove duplicates": () => {
          if(!rows.length) return show("Load a CSV first.");
          const seen = new Set(), before = rows.length;
          rows=rows.filter((row,i)=>{
            if(i===0 && $("#header9").checked) return true;
            const key=JSON.stringify(row);
            if(seen.has(key))return false;
            seen.add(key);
            return true;
          });
          drawSheet();
          show((before-rows.length)+" duplicate rows removed.");
        },
        "Replace all": guarded(()=>{
          const term=$("#findCsv9").value, next=$("#replaceCsv9").value;
          checkInput(rows.length && term,"Load a CSV and enter text to find.");
          let changed=0, length=0;
          const result=rows.map((row,i)=>row.map(v=>{
            if(i===0 && $("#header9").checked) return v;
            const parts=v.split(term);
            length+=v.length+(parts.length-1)*(next.length-term.length);
            checkInput(length<=4000000,"Replacement exceeds 4 million characters.");
            changed+=parts.length-1;
            return parts.join(next);
          }));
          rows=result;
          drawSheet();
          return changed+" replacements.";
        }),
        "Export CSV": () => {
          if (rows.length)
            downloadBlob(
              new Blob([Papa.unparse(rows, { escapeFormulae: true })]),
              "edited.csv",
            );
          else show("Load a CSV first.");
        },
      });
      const sheet = $("#sheet"),
        saveCSV = $("#work .action:last-child");
      clearSheet();
      $("#work input[type=file]").addEventListener("change", () => {
        clearSheet();
        show("Choose Load to edit this file.");
      });
    },
  );
  const img = picker("image/*");
  add(
    "Studio",
    "QR Scanner",
    "Decode a QR code from a photo without opening the link.",
    () =>
      setup(img, {
        Read: runAsync(async () => {
          await loadScript(cdn + "jsqr@1.4.0/dist/jsQR.js");
          const image = await createImageBitmap(files()[0]),
            c = resize(image, image.width, image.height);
          image.close();
          return (
            jsQR(
              c.getContext("2d").getImageData(0, 0, c.width, c.height).data,
              c.width,
              c.height,
            )?.data || "No QR code found."
          );
        }),
      }),
  );
  const color = field("Background", "back", "#c0e7ff", "color");
  tool(
    "Background Replacement",
    "Replace a portrait background with a solid color.",
    img + color,
    async ([f]) => {
      const im = await createImageBitmap(f),
        c = resize(im, im.width, im.height);
      im.close();
      await isolate(c);
      const g = c.getContext("2d");
      g.globalCompositeOperation = "destination-over";
      g.fillStyle = val("back");
      g.fillRect(0, 0, c.width, c.height);
      return [await canvasBlob(c), "portrait.png", c];
    },
  );
  tool(
    "Object Patch",
    "Cover a small object by copying a nearby rectangle. Coordinates in pixels.",
    img +
      ["From X", "From Y", "To X", "To Y", "Width", "Height"]
        .map((x, i) => numeric(x, "patch" + i, [0, 0, 100, 100, 50, 50][i]))
        .join(""),
    async ([f]) => {
      const im = await createImageBitmap(f),
        c = resize(im, im.width, im.height),
        [x, y, a, b, w, h] = Array.from({ length: 6 }, (_, i) =>
          integer("patch" + i, i >= 4 ? 1 : 0, 12000),
        );
      checkInput(
        Math.max(x, a) + w <= c.width && Math.max(y, b) + h <= c.height,
        "Keep both rectangles inside the image.",
      );
      c.getContext("2d").drawImage(im, x, y, w, h, a, b, w, h);
      im.close();
      return [await canvasBlob(c), "patch.png", c];
    },
  );
  add(
    "Studio",
    "Image Workflow",
    "Drag steps to reorder, toggle them on or off and process up to 20 photos into a ZIP or PDF.",
    () => {
      const stages = ["Remove portrait background", "Resize", "Compress JPEG"];
      const enabled = new Set(stages.slice(1));
      fileTask(
        picker("image/*", true) +
          '<div class="flow"></div>' +
          numeric("Maximum width", "width", 1200) +
          numeric("JPEG quality %", "quality", 82) +
          choice("Export", "destination", ["ZIP", "PDF"]),
        "Process",
        async ({ signal, progress }) => {
          const fs = files(),
            steps = stages.filter((x) => enabled.has(x)),
            width = integer("width", 1, 5000),
            quality = integer("quality", 1, 100) / 100,
            toPDF = val("destination") === "PDF";
          checkInput(fs.length <= 20, "Choose up to 20 files.");
          const out = toPDF
            ? await (
                await library("PDFLib", "pdf-lib.min")
              ).PDFDocument.create()
            : new (await library("JSZip", "zip"))();
          let preview;
          for (const [i, f] of fs.entries()) {
            signal.throwIfAborted();
            const im = await createImageBitmap(f);
            let c;
            try {
              c = resize(
                im,
                im.width,
                im.height,
                0,
                0,
                im.width,
                im.height,
                true,
              );
            } finally {
              im.close();
            }
            let jpeg = false;
            for (const step of steps) {
              signal.throwIfAborted();
              if (step === stagesByName[0]) {
                await isolate(c);
                jpeg = false;
              }
              if (step === "Resize" && c.width > width)
                c = resize(
                  c,
                  width,
                  Math.max(1, Math.round((c.height * width) / c.width)),
                  0,
                  0,
                  c.width,
                  c.height,
                  true,
                );
              if (step === "Compress JPEG") {
                c = resize(c, c.width, c.height);
                jpeg = true;
                if (step !== steps.at(-1)) {
                  const decoded = await createImageBitmap(await encode(c));
                  c = resize(decoded, c.width, c.height);
                  decoded.close();
                }
              }
            }
            function encode(canvas) {
              return new Promise((resolve) =>
                canvas.toBlob(resolve, "image/jpeg", quality),
              );
            }
            const blob = jpeg ? await encode(c) : await canvasBlob(c);
            if (toPDF) {
              const bytes = await blob.arrayBuffer(),
                image = jpeg
                  ? await out.embedJpg(bytes)
                  : await out.embedPng(bytes);
              out.addPage([c.width, c.height]).drawImage(image, {
                x: 0,
                y: 0,
                width: c.width,
                height: c.height,
              });
            } else
              out.file(
                i +
                  1 +
                  "-" +
                  f.name.replace(/\.[^.]*$/, "").replace(/[\\/:]/g, "_") +
                  (jpeg ? ".jpg" : ".png"),
                blob,
              );
            if (i === 0) {
              const scale = Math.min(1, 840 / Math.max(c.width, c.height));
              preview = resize(
                c,
                Math.max(1, Math.round(c.width * scale)),
                Math.max(1, Math.round(c.height * scale)),
                0,
                0,
                c.width,
                c.height,
                true,
              );
            }
            c.width = c.height = 0;
            progress(i + 1, fs.length);
          }
          return toPDF
            ? [
                new Blob([await out.save()], { type: "application/pdf" }),
                "photos.pdf",
                preview,
              ]
            : [
                await out.generateAsync({ type: "blob" }),
                "images.zip",
                preview,
              ];
        },
      );
      const stagesByName = [...stages];
      function move(i, j) {
        if (i >= 0 && i < stages.length) {
          stages.splice(j, 0, stages.splice(i, 1)[0]);
          paint();
        }
      }
      function paint() {
        const container = $(".flow");
        container.replaceChildren();
        stages.forEach((name, i) => {
          const row = document.createElement("div"),
            box = document.createElement("input"),
            btn = document.createElement("button");
          row.draggable = true;
          row.ondragstart = (e) =>
            e.dataTransfer.setData("application/x-step", String(i));
          row.ondragover = (e) => e.preventDefault();
          row.ondrop = (e) =>
            move(Number(e.dataTransfer.getData("application/x-step") || -1), i);
          box.type = "checkbox";
          box.checked = enabled.has(name);
          box.setAttribute("aria-label", name);
          box.onchange = () =>
            box.checked ? enabled.add(name) : enabled.delete(name);
          btn.textContent = "Move up";
          btn.onclick = () => move(i, i - 1);
          row.append(box, name);
          if (i) row.append(btn);
          container.append(row);
        });
      }
      paint();
    },
  );
}

export async function isolate(c) {
    const base = cdn + "@mediapipe/selfie_segmentation@0.1.1675465747/";
    await loadScript(base + "selfie_segmentation.js");
    const model = new SelfieSegmentation({ locateFile: (f) => base + f });
    model.setOptions({ modelSelection: 0 });
    model.onResults((r) => {
      const g = c.getContext("2d");
      g.save();
      g.globalCompositeOperation = "destination-in";
      g.drawImage(r.segmentationMask, 0, 0, c.width, c.height);
      g.restore();
    });
    try {
      await model.send({ image: c });
    } finally {
      await model.close();
    }
  }
