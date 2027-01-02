import { inferWrapper, formatApex } from "./hub.js";
import { isolate } from "./studio.js";
import { withPDF, raster } from "./documents.js";
export function register(add) {
  add(
    "Productivity",
    "Workflow Builder",
    "Reorder steps by dragging or using arrows. Save templates without storing input files or text.",
    () => {
      const defaults = {
        Developer: ["Format JSON", "JSON to Apex", "Format Apex"],
        Images: [
          "Remove background",
          "Resize",
          "Compress JPEG",
          "Images to PDF",
        ],
        Documents: ["Merge PDF", "Number pages", "Flatten PDF"],
      };
      const available = {
        Developer: [
          ...defaults.Developer,
          "Minify JSON",
          "Validate JSON","Trim text",
          "Remove empty lines",
        ],
        Images: [...defaults.Images, "Grayscale","Watermark","Resize if wider"],
        Documents: [...defaults.Documents, "Reverse pages","Watermark PDF"],
      };
      let steps = [],
        templates = read("workflows", []),
        url,
        busy = false,
        cancelled = false;
      setup(
        '<div class="v4">' +
          choice("Template", "kind", Object.keys(defaults)) +
          '<section id="sourceText">' +
          area +
          '</section><section id="sourceFiles"><input type="file" multiple aria-label="Workflow files"></section><section id="imageSettings">' +
          numeric("Max width", "limitWidth", 1200) +
          numeric("JPEG quality %", "jpegQuality", 82) +
          '</section><p id="warning"></p><div id="steps"></div><div class="editorBar"><select id="step" aria-label="Step to add"></select><button id="appendStep">Add step</button></div>' +
          field("Watermark text · not saved", "mark18", "Draft") +
          '<label id="zip18"><input type="checkbox"> Export images separately in a ZIP instead of a PDF</label>'+
          field("Save as", "recipe", "My workflow") +
          '<div class="editorBar"><button id="storeRecipe">Save workflow</button><select aria-label="Saved workflows" id="savedRecipes"></select><button id="recall">Load</button><button id="deleteRecipe">Delete</button></div><div id="result"></div></div>',
        {
          "Run workflow": run,
          Cancel: () => {
            if (busy) {
              cancelled = true;
              show("Stopping after the current operation…");
            }
          },
        },
      );
      const kind = $("#kind"),
        list = $("#steps"),
        saved = $("#savedRecipes"),
        result = $("#result"),
        upload = $("#sourceFiles input");
      $("textarea").value = '{"account":{"name":"Lotus","active":true}}';
      function drop() {
        if (url) URL.revokeObjectURL(url);
        result.replaceChildren();
        url = null;
      }
      cleanup = () => {
        cancelled = true;
        drop();
      };
      function names() {
        saved.replaceChildren();
        templates.forEach((t, i) => saved.add(new Option(t.name, i)));
      }
      names();
      function load(t) {
        drop();
        show("");
        upload.value = "";
        if (t) {
          kind.value = t.kind;
          $("#recipe").value = t.name;
          $("#limitWidth").value = t.width;
          $("#jpegQuality").value = t.quality;
        }
        const k = kind.value;
        steps = [...(t?.steps || defaults[k])];
        $("#zip18").hidden=k!=="Images";
        $("#zip18 input").checked=t?.zip===true;
        $("#mark18").parentElement.hidden=k==="Developer";
        $("#sourceText").hidden = k !== "Developer";
        $("#sourceFiles").hidden = k === "Developer";
        $("#imageSettings").hidden = k !== "Images";
        upload.accept = k === "Images" ? "image/*" : ".pdf";
        $("#warning").textContent =
          k === "Documents"
            ? "Flatten PDF converts pages to images. Forms, links and selectable text are lost."
            : k === "Images"
              ? "Finish with Images to PDF. JPEG flattens transparency."
              : "Choose steps compatible with your text.";
        $("#step").replaceChildren(
          ...available[k].map((x) => new Option(x, x)),
        );
        paint();
      }
      function move(a, b) {
        if (busy || a < 0 || a >= steps.length || b < 0 || b >= steps.length)
          return;
        steps.splice(b, 0, steps.splice(a, 1)[0]);
        paint();
      }
      function paint() {
        drop();
        list.replaceChildren();
        steps.forEach((s, i) => {
          const row = document.createElement("div");
          row.className = "flowStep";
          row.draggable = true;
          row.ondragstart = (e) =>
            e.dataTransfer.setData("application/x-index", String(i));
          row.ondragover = (e) => e.preventDefault();
          row.ondrop = (e) => {
            e.preventDefault();
            move(
              Number(e.dataTransfer.getData("application/x-index") || -1),
              i,
            );
          };
          const caption = document.createElement("strong");
          caption.textContent = i + 1 + ". " + s;
          row.append(caption);
          for (const [name, fn] of [
            ["↑", () => move(i, i - 1)],
            ["↓", () => move(i, i + 1)],
            [
              "Remove",
              () => {
                steps.splice(i, 1);
                paint();
              },
            ],
          ]) {
            const b = document.createElement("button");
            b.textContent = name;
            b.setAttribute("aria-label", name + " " + s);
            b.onclick = fn;
            row.append(b);
          }
          list.append(row);
        });
      }
      kind.onchange = () => load();
      load();
      $("#appendStep").onclick = () => {
        if (steps.length >= 15) return toast("Use up to 15 steps.");
        steps.push(val("step"));
        paint();
      };
      $("#storeRecipe").onclick = () => {
        const name = val("recipe");
        if (!name || !steps.length)
          return show("Choose a name and at least one step.");
        templates = [
          {
            name,
            steps: [...steps],
            kind: kind.value,
            width: val("limitWidth"),
            quality: val("jpegQuality"),zip:$("#zip18 input").checked,
          },
          ...templates.filter((t) => t.name !== name),
        ];
        if (save("workflows", templates)) toast("Workflow saved");
        names();
      };
      const share=document.createElement("div");share.className="editorBar";
      share.innerHTML='<button>Export workflows</button><button>Import workflows</button><button>Record steps</button><button>Replay steps</button>';
      $("#savedRecipes").parentElement.after(share);
      const [send,receive,record,replay]=share.children;
      const uploadRecipe=document.createElement("input");uploadRecipe.type="file";uploadRecipe.accept=".json";
      send.onclick=()=>downloadBlob(new Blob([JSON.stringify(templates)],{type:"application/json"}),"workflows.json");
      receive.onclick=()=>uploadRecipe.click();
      uploadRecipe.onchange=async()=>{
        try{
          const file=uploadRecipe.files[0];if(!file||file.size>200000)throw Error();
          const rows=JSON.parse(await file.text());
          if(!validSetting("workflows",rows)||rows.length>100||!rows.every(t=>t.steps.length&&t.steps.every(s=>available[t.kind].includes(s))))throw Error();
          if(!list.isConnected||busy)return;
          templates.push(...rows.filter(row=>!templates.some(t=>t.name===row.name)));
          save("workflows",templates);names();toast("Imported new workflow names");
        }catch{toast("Choose a valid workflow export")}
        uploadRecipe.value="";
      };
      let recording=false,macro;
      record.onclick=()=>{
        if(!recording){recording=true;record.textContent="Finish recording";toast("Edit the step sequence, then finish recording");return}
        recording=false;record.textContent="Record steps";
        macro={kind:kind.value,steps:steps.slice(),width:val("limitWidth"),quality:val("jpegQuality"),zip:$("#zip18 input").checked};
        toast("Step sequence captured for this visit");
      };
      replay.onclick=()=>{
        if(!macro||macro.kind!==kind.value)return toast("Record a sequence for this template first.");
        steps=macro.steps.slice();$("#limitWidth").value=macro.width;$("#jpegQuality").value=macro.quality;
        $("#zip18 input").checked=macro.zip;paint();run();
      };
      $("#recall").onclick = () => {
        if (templates[saved.selectedIndex])
          load(templates[saved.selectedIndex]);
      };
      $("#deleteRecipe").onclick = () => {
        if (saved.selectedIndex >= 0) {
          templates.splice(saved.selectedIndex, 1);
          save("workflows", templates);
          names();
        }
      };
      function check() {
        if (cancelled || !list.isConnected) throw Error("Cancelled");
      }
      function output(blob, name) {
        const a = document.createElement("a");
        a.href = url = URL.createObjectURL(blob);
        a.download = name;
        a.textContent = "Download " + name;
        result.replaceChildren(a);
      }
      async function run() {
        if (busy) return;
        cancelled = false;
        busy = true;
        paint();
        const controls = [
          ...$("#work .v4").querySelectorAll("button,input,select,textarea"),
        ];
        controls.forEach((x) => (x.disabled = true));
        const meter = document.createElement("progress");
        meter.setAttribute("aria-label", "Steps completed");
        meter.max = steps.length;
        meter.value = 0;
        result.append(meter);
        const mode = kind.value,
          files = [...upload.files],zipImages=mode==="Images"&&$("#zip18 input").checked,stamp=val("mark18");
        let current,
          text = input(),
          pdf,
          images = files;
        try {
          checkInput(steps.length, "Add at least one step.");
          if (mode !== "Developer")
            checkInput(
              files.length &&
                files.length <= 20 &&
                files.reduce((sum, f) => sum + f.size, 0) <= 100 * 1024 * 1024,
              "Use 1–20 files under 100 MB combined.",
            );
          checkInput(steps.every(s=>available[mode].includes(s)),"Unsupported workflow step.");
          if(mode==="Images"&&zipImages){
            checkInput(steps.some(s=>s!=="Images to PDF"),"Choose at least one image operation.");
          }
          if (mode === "Images"&&!zipImages)
            checkInput(
              steps.at(-1) === "Images to PDF" &&
                steps.indexOf("Images to PDF") === steps.length - 1,
              "Place Images to PDF once at the end.",
            );
          if (mode === "Documents")
            checkInput(
              steps[0] === "Merge PDF" && steps.lastIndexOf("Merge PDF") === 0,
              "Start with one Merge PDF step.",
            );
          const lib =
            mode === "Developer"
              ? null
              : await library("PDFLib", "pdf-lib.min");
          for (const [i, name] of steps.entries()) {
            check();
            current = list.children[i];
            current.classList.add("current");
            show("Step " + (i + 1) + " of " + steps.length + " · " + name);
            await new Promise((r) => setTimeout(r, 12));
            check();
            if (mode === "Developer") {
              if(name==="Validate JSON")JSON.parse(text);
              if (name === "Format JSON")
                text = JSON.stringify(JSON.parse(text), null, 2);
              if (name === "Minify JSON")
                text = JSON.stringify(JSON.parse(text));
              if (name === "JSON to Apex")
                text = inferWrapper(JSON.parse(text));
              if (name === "Format Apex") text = formatApex(text);
              if (name === "Trim text") text = text.trim();
              if (name === "Remove empty lines")
                text = text
                  .split("\n")
                  .filter((l) => l.trim())
                  .join("\n");
            } else if (name === "Merge PDF") {
              pdf = await lib.PDFDocument.create();
              for (const f of files) {
                check();
                const doc = await lib.PDFDocument.load(await f.arrayBuffer());
                for (const page of await pdf.copyPages(
                  doc,
                  doc.getPageIndices(),
                ))
                  pdf.addPage(page);
              }
            } else if (name === "Watermark PDF") {
              for(const p of pdf.getPages())p.drawText(stamp.slice(0,70),{x:30,y:p.getHeight()/2,size:24,opacity:.35});
            } else if (name === "Number pages") {
              pdf
                .getPages()
                .forEach((page, j) =>
                  page.drawText(String(j + 1), {
                    x: page.getWidth() / 2,
                    y: 16,
                    size: 10,
                  }),
                );
            } else if (name === "Reverse pages") {
              const next = await lib.PDFDocument.create();
              for (const page of await next.copyPages(
                pdf,
                pdf.getPageIndices().reverse(),
              ))
                next.addPage(page);
              pdf = next;
            } else if (name === "Flatten PDF") {
              const next = await lib.PDFDocument.create();
              await withPDF(
                async (doc) => {
                  for (let n = 1; n <= doc.numPages; n++) {
                    check();
                    const page = await doc.getPage(n),
                      c = await raster(page, 1.2),
                      v = page.getViewport({ scale: 1 }),
                      jpg = await next.embedJpg(
                        await (
                          await new Promise((r) =>
                            c.toBlob(r, "image/jpeg", 0.75),
                          )
                        ).arrayBuffer(),
                      );
                    next
                      .addPage([v.width, v.height])
                      .drawImage(jpg, {
                        x: 0,
                        y: 0,
                        width: v.width,
                        height: v.height,
                      });
                    c.width = 0;
                    page.cleanup();
                  }
                },
                new Blob([await pdf.save()]),
              );
              pdf = next;
            } else {
              if(name==="Images to PDF"&&zipImages){
                current.className="flowStep done";meter.value=i+1;continue;
              }
              if (name === "Images to PDF")
                pdf = await lib.PDFDocument.create();
              const out = [];
              for (const f of images) {
                check();
                const im = await createImageBitmap(f);
                try {
                  const width =
                    (name === "Resize"||name==="Resize if wider")
                      ? Math.min(im.width, integer("limitWidth", 1, 5000))
                      : im.width;
                  if(name==="Resize if wider"&&im.width<=width){out.push(f);continue}
                  const c = resize(
                    im,
                    width,
                    Math.max(1, Math.round((im.height * width) / im.width)),
                    0,
                    0,
                    im.width,
                    im.height,
                    name !== "Compress JPEG",
                  );
                  if (name === "Remove background") await isolate(c);
                  if(name==="Watermark"){
                    const g=c.getContext("2d");
                    g.font="bold "+Math.max(10,c.width/26)+"px sans-serif";
                    g.fillStyle="#ffffffdd";g.shadowColor="#000";g.shadowBlur=5;
                    g.fillText(stamp.slice(0,70),c.width*.05,c.height*.92,c.width*.9);
                  }
                  if (name === "Grayscale") {
                    const g = c.getContext("2d"),
                      data = g.getImageData(0, 0, c.width, c.height),
                      pixels = data.data;
                    for (let j = 0; j < pixels.length; j += 4)
                      pixels[j] =
                        pixels[j + 1] =
                        pixels[j + 2] =
                          0.299 * pixels[j] +
                          0.587 * pixels[j + 1] +
                          0.114 * pixels[j + 2];
                    g.putImageData(data, 0, 0);
                  }
                  if (name === "Images to PDF") {
                    const img =
                      f.type === "image/jpeg"
                        ? await pdf.embedJpg(await f.arrayBuffer())
                        : await pdf.embedPng(
                            await (await canvasBlob(c)).arrayBuffer(),
                          );
                    pdf
                      .addPage([c.width, c.height])
                      .drawImage(img, {
                        x: 0,
                        y: 0,
                        width: c.width,
                        height: c.height,
                      });
                  } else if (name === "Compress JPEG") {
                    const q = integer("jpegQuality", 1, 100) / 100;
                    out.push(
                      await new Promise((r) => c.toBlob(r, "image/jpeg", q)),
                    );
                  } else out.push(await canvasBlob(c));
                  c.width = 0;
                } finally {
                  im.close();
                }
              }
              images = out;
            }
            check();
            meter.value = i + 1;
            current.className = "flowStep done";
          }
          if(zipImages){
            const Zip=await library("JSZip","zip"),zip=new Zip();
            images.forEach((img,i)=>zip.file("image-"+(i+1)+"."+(img.type==="image/jpeg"?"jpg":img.type.split("/")[1]||"bin"),img));
            const archive=await zip.generateAsync({type:"blob"});check();output(archive,"workflow.zip");
            show(images.length+" images exported");return;
          }
          const blob = pdf
            ? new Blob([await pdf.save()], { type: "application/pdf" })
            : new Blob([text], { type: "text/plain" });
          check();
          output(blob, pdf ? "workflow.pdf" : "workflow.txt");
          show(pdf ? "Complete · " + pdf.getPageCount() + " pages" : text);
        } catch (e) {
          if (list.isConnected) {
            if (current) current.className = "flowStep failed";
            drop();
            show(e.message);
          }
        } finally {
          busy = false;
          controls.forEach((x) => (x.disabled = false));
        }
      }
    },
  );
}
