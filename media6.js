import { withPDF, raster } from "./documents.js";
export function media(mode, fields, preview, button) {
  if (mode === "PDF") {
    fields.innerHTML =
      '<label>Choose one or more PDFs (100 pages total)<input type=file multiple accept=".pdf"></label><p>Drag thumbnails or use arrows. Select pages to rotate or remove together.</p>';
    let pages = [],
      file,
      revision = 0,
      from;
    function draw() {
      preview.className = "pages6";
      preview.replaceChildren();
      for (const p of pages) {
        const el = document.createElement("section");
        el.draggable = true;
        el.innerHTML =
          "<label><input type=checkbox> Page " +
          (p.i + 1) +
          '</label><div><button aria-label="Move earlier">←</button><button aria-label="Move later">→</button></div>';
        el.querySelector("input").checked = p.selected;
        el.onchange = (e) => (p.selected = e.target.checked);
        el.ondragstart = (e) => {
          from = p;
          e.dataTransfer.setData("text/plain", String(p.i));
        };
        el.ondragover = (e) => e.preventDefault();
        el.ondrop = (e) => {
          e.preventDefault();
          move(from, pages.indexOf(p));
        };
        el.querySelectorAll("button").forEach(
          (b, i) =>
            (b.onclick = () => move(p, pages.indexOf(p) + (i ? 1 : -1))),
        );
        p.c.style.transform = "rotate(" + p.angle + "deg)";
        p.c.style.clipPath="inset("+(p.margin||0)+"%)";
        el.prepend(p.c);
        preview.append(el);
      }
    }
    function move(p, to) {
      if (!pages.includes(p) || to < 0 || to >= pages.length) return;
      pages.splice(pages.indexOf(p), 1);
      pages.splice(to, 0, p);
      draw();
    }
    const compare=document.createElement("section");
    compare.className="compare12";
    preview.after(compare);
    fields.insertAdjacentHTML("beforeend",numeric("Comparison page","comparePage12",1));
    let viewRevision=0;
    button("Compare pages",async()=>{
      const files=Array.from(fields.querySelector("input").files);
      checkInput(files.length===2 && pages.length,"Load two PDFs first.");
      const pageNo=integer("comparePage12",1,100), id=++viewRevision;
      compare.replaceChildren();
      const pair=document.createDocumentFragment();
      for(const file of files){
        const figure=document.createElement("figure"), caption=document.createElement("figcaption");
        caption.textContent=file.name+" · "+pageNo;
        figure.append(caption);
        await withPDF(async doc=>{
          if(pageNo>doc.numPages){figure.append("Page missing");return}
          const page=await doc.getPage(pageNo), size=page.getViewport({scale:1});
          const canvas=await raster(page,Math.min(1200/size.width,1650/size.height));
          canvas.setAttribute("aria-label",caption.textContent);
          figure.append(canvas);
          page.cleanup();
        },file);
        if(id!==viewRevision || !preview.isConnected)return;
        pair.append(figure);
      }
      compare.append(pair);
      compare.scrollIntoView({block:"nearest"});
      return "Original pages side by side";
    });
    fields.querySelector("input").onchange = async (e) => {
      viewRevision++;compare.replaceChildren();
      const rev = ++revision;
      const chosen=Array.from(e.target.files);
      file=null;
      pages = [];
      draw();
      try {
        if(!chosen.length) return show("Choose PDFs to begin.");
        checkInput(chosen.reduce((n,f)=>n+f.size,0)<=100000000,"Use up to 100 MB combined.");
        let source=chosen[0];
        if(chosen.length>1){
          const {PDFDocument}=await library("PDFLib","pdf-lib.min");
          const combined=await PDFDocument.create();
          for(const f of chosen){
            if(rev!==revision || !preview.isConnected)return;
            const doc=await PDFDocument.load(await f.arrayBuffer());
            checkInput(combined.getPageCount()+doc.getPageCount()<=100,"Use up to 100 pages total.");
            const copies=await combined.copyPages(doc,doc.getPageIndices());
            for(const page of copies)combined.addPage(page);
          }
          source=new File([await combined.save()],"merged.pdf",{type:"application/pdf"});
        }
        if(rev!==revision || !preview.isConnected)return;
        file=source;
        const batch = [];
        await withPDF(async (d) => {
          checkInput(d.numPages <= 100, "Split into 100-page batches first.");
          for (let i = 0; i < d.numPages; i++) {
            if (rev !== revision || !preview.isConnected) return;
            const page = await d.getPage(i + 1),
              v = page.getViewport({ scale: 1 });
            batch.push({
              i,
              c: await raster(page, 240 / Math.max(v.width, v.height)),
              angle: 0,
              selected: false,
            });
            page.cleanup();
            if (preview.isConnected)
              show("Loading " + (i + 1) + " / " + d.numPages);
          }
        }, file);
        if (rev === revision && preview.isConnected) {
          pages = batch;
          draw();
          show("Ready");
        }
      } catch (e) {
        if (preview.isConnected) show(e.message);
      }
    };
    fields.insertAdjacentHTML("beforeend",numeric("Crop margin per edge (%)","margin9",5)+"<small>Crop hides content outside the new page boundary. It does not redact it. Use 0 to reset.</small>");
    button("Crop selected",()=>{
      const margin=+val("margin9");
      checkInput(pages.some(p=>p.selected) && margin>=0 && margin<=40,"Select pages and use 0–40%.");
      for(const p of pages) if(p.selected) p.margin=margin;
      draw();
      return "Crop margin applied · "+margin+"% per edge";
    });
    for(const mode of ["Select all pages","Invert selection","Select odd pages","Select even pages"]){
      button(mode,()=>{
        checkInput(file && pages.length,"Load pages first.");
        pages.forEach((p,i)=>p.selected=mode==="Invert selection"?!p.selected:
          mode==="Select all pages"||i%2===Number(mode==="Select even pages"));
        draw();
        return pages.filter(p=>p.selected).length+" pages selected";
      });
    }
    button("Rotate selected", () => {
      pages.forEach((p) => {
        if (p.selected) p.angle = (p.angle + 90) % 360;
      });
      draw();
    });
    button("Remove selected", () => {
      checkInput(
        pages.some((p) => !p.selected),
        "Keep at least one page.",
      );
      pages = pages.filter((p) => !p.selected);
      draw();
    });
    async function assemble(sourcePages=pages) {
      checkInput(pages.length, "Choose a PDF first.");
      const order = sourcePages.map((p) => ({ ...p })),
        bytes = await file.arrayBuffer(),
        lib = await library("PDFLib", "pdf-lib.min"),
        doc = await lib.PDFDocument.load(bytes),
        out = await lib.PDFDocument.create();
      const list = await out.copyPages(
        doc,
        order.map((p) => p.i),
      );
      list.forEach((p, i) => {
        p.setRotation(
          lib.degrees((p.getRotation().angle + order[i].angle) % 360),
        );
        if(order[i].margin){
          const {x,y,width,height}=p.getCropBox(), f=order[i].margin/100;
          p.setCropBox(x+width*f,y+height*f,width*(1-2*f),height*(1-2*f));
        }
        out.addPage(p);
      });
      return new File([await out.save()],"pages.pdf",{type:"application/pdf"});
    }
    button("Preview selected page",async()=>{
      const page=pages.find(p=>p.selected);
      checkInput(page,"Select a thumbnail first.");
      const token=++viewRevision;
      await withPDF(async doc=>{
        const source=await doc.getPage(page.i+1),v=source.getViewport({scale:1});
        const canvas=await raster(source,Math.min(1200/v.width,1600/v.height));
        source.cleanup();
        if(token===viewRevision&&compare.isConnected){
          canvas.setAttribute("aria-label","Original page "+(page.i+1));
          compare.replaceChildren(canvas);
        }
      },file);
      return "Original page "+(page.i+1)+" before edits";
    });
    button("Extract selected",async()=>{
      const chosen=pages.filter(p=>p.selected);
      checkInput(chosen.length,"Select pages to extract.");
      downloadBlob(await assemble(chosen),"selected.pdf");
    });
    button("Compare text",async()=>{
      const inputs=Array.from(fields.querySelector("input").files), rev=revision;
      checkInput(inputs.length===2 && pages.length,"Load two PDFs to compare their original page text.");
      const documents=[];
      for(const input of inputs){
        const lines=[];
        await withPDF(async doc=>{
          for(let i=1;i<=doc.numPages && rev===revision && preview.isConnected;i++){
            const page=await doc.getPage(i);
            const content=await page.getTextContent();
            lines.push(content.items.map(t=>t.str).join(" ").replace(/\s+/g," ").trim());
            page.cleanup();
          }
        },input);
        if(rev!==revision || !preview.isConnected)return;
        documents.push(lines);
      }
      const [a,b]=documents, changes=[];
      for(let i=0;i<Math.max(a.length,b.length);i++){
        if(a[i]===b[i])continue;
        let j=0;
        while(j<a[i]?.length && a[i][j]===b[i]?.[j])j++;
        const excerpt=text=>text===undefined?"Missing page":text.slice(Math.max(0,j-35),j+75)||"(empty)";
        changes.push("Page "+(i+1)+" · "+excerpt(a[i])+" → "+excerpt(b[i]));
      }
      return (changes.join("\n")||"No text differences.")+"\nText only. Images and layout excluded.";
    });
    button("Export PDF",async()=>downloadBlob(await assemble(),"pages.pdf"));
    button("Annotate and sign",async()=>{
      const rev=revision, data=await assemble();
      if(rev!==revision || !preview.isConnected)return;
      transfer10={id:"pdf-desk",payload:data};
      location.hash="workspace";
    });
    return;
  }
  const sig = mode === "Signature";
  const c = document.createElement("canvas");
  c.width = 800;
  c.height = 300;
  c.style.touchAction = "none";
  c.style.maxHeight = "none";
  c.style.height = "auto";
  preview.append(c);
  const ctx = c.getContext("2d"),
    base = document.createElement("canvas"),
    g = base.getContext("2d"),
    original = document.createElement("canvas");
  let background,
    box,
    drag,
    point = [40, 60],
    ready = sig;
  if (!sig) {
    fields.innerHTML =
      '<label>Photo<input type=file accept="image/*"></label>' +
      choice("Drag mode", "drag6", [
        "Crop corners",
        "Watermark",
        "Erase",
        "Restore",
      ]) +
      choice("Filter","filter9",["Original","Mono","Warm","Cool"]) +
      choice("Crop preset","ratio9",["Free","1:1","4:3","16:9","9:16"]) +
      '<label>Brush radius (% of width)<input id="brush9" type="range" min="1" max="12" value="3"></label>'+
      field("Watermark", "water6", "") +
      choice("Background", "bgMode7", ["Transparent", "Solid", "Photo"]) +
      field("Background color", "bgColor7", "#dfe8ff", "color") +
      '<label>Replacement photo<input type="file" id="bgFile7" accept="image/*"></label>' +
      ["Brightness", "Contrast", "Saturation"]
        .map(
          (s, i) =>
            "<label>" +
            s +
            '<input type=range min=0 max=200 value=100 id="adj' +
            i +
            '"></label>',
        )
        .join("");
    fields.oninput = () => paint();
    $("#bgFile7").onchange = async (e) => {
      try {
        const image = await createImageBitmap(e.target.files[0]);
        background?.close();
        background = image;
        $("#bgMode7").value = "Photo";
        paint();
      } catch {
        show("Choose a valid background photo.");
      }
    };
    fields.querySelector("input").onchange = async (e) => {
      try {
        const im = await createImageBitmap(e.target.files[0]);
        checkInput(
          im.width * im.height <= 16000000,
          "Use an image under 16 MP.",
        );
        c.width = base.width = original.width = im.width;
        c.height = base.height = original.height = im.height;
        g.drawImage(im, 0, 0);
        original.getContext("2d").drawImage(im, 0, 0);
        im.close();
        box = [0, 0, c.width, c.height];
        point = [c.width * 0.1, c.height * 0.5];
        ready = true;
        paint();
      } catch (err) {
        show(err.message);
      }
    };
    button("Remove portrait background", async () => {
      checkInput(ready, "Choose a photo.");
      const { isolate } = await import("./studio.js");
      await isolate(base);
      paint();
    });
    button("Center crop",()=>{
      checkInput(ready,"Choose a photo first.");
      const [a,b]=val("ratio9").split(":").map(Number);
      const ratio=b?a/b:c.width/c.height;
      const w=Math.max(1,Math.round(Math.min(c.width,c.height*ratio)));
      const h=Math.max(1,Math.round(Math.min(c.height,c.width/ratio)));
      const x=Math.floor((c.width-w)/2),y=Math.floor((c.height-h)/2);
      box=[x,y,x+w,y+h];
      paint();
    });
    button("Reset crop", () => {
      box = [0, 0, c.width, c.height];
      paint();
    });
  } else button("Clear", () => ctx.clearRect(0, 0, c.width, c.height));
  function paint(exporting = false) {
    if (!ready || sig) return;
    ctx.clearRect(0, 0, c.width, c.height);
    if (val("bgMode7") === "Solid") {
      ctx.fillStyle = val("bgColor7");
      ctx.fillRect(0, 0, c.width, c.height);
    }
    if (val("bgMode7") === "Photo" && background) {
      const k = Math.max(
        c.width / background.width,
        c.height / background.height,
      );
      ctx.drawImage(
        background,
        (c.width - background.width * k) / 2,
        (c.height - background.height * k) / 2,
        background.width * k,
        background.height * k,
      );
    }
    ctx.save();
    ctx.filter =
      "brightness(" +
      val("adj0") +
      "%) contrast(" +
      val("adj1") +
      "%) saturate(" +
      val("adj2") +
      "%)" + [""," grayscale(1)"," sepia(.45)"," hue-rotate(24deg)"][$("#filter9").selectedIndex];
    ctx.drawImage(base, 0, 0);
    ctx.restore();
    ctx.font = "bold " + Math.max(12, c.width / 22) + "px sans-serif";
    ctx.fillStyle = "white";
    ctx.shadowBlur = 4;
    ctx.shadowColor = "#222";
    ctx.fillText(val("water6"), ...point);
    ctx.shadowBlur = 0;
    if (exporting) return;
    const [x, y, r, b] = box,
      z = Math.max(2, c.width / 60);
    ctx.strokeStyle = "#8256ff";
    ctx.lineWidth = z / 5;
    ctx.strokeRect(x, y, r - x, b - y);
    ctx.fillStyle = "#8256ff";
    for (const u of [x, r])
      for (const v of [y, b]) ctx.fillRect(u - z, v - z, 2 * z, 2 * z);
  }
  function pos(e) {
    const r = c.getBoundingClientRect();
    return [
      Math.max(
        0,
        Math.min(
          c.width,
          Math.round(((e.clientX - r.left) * c.width) / r.width),
        ),
      ),
      Math.max(
        0,
        Math.min(
          c.height,
          Math.round(((e.clientY - r.top) * c.height) / r.height),
        ),
      ),
    ];
  }
  c.onpointerdown = (e) => {
    if (!ready) return;
    c.setPointerCapture(e.pointerId);
    const [x, y] = pos(e);
    drag = sig ? "Pen" : val("drag6");
    if (drag === "Pen") {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#162967";
      ctx.lineCap = "round";
    }
    if (drag === "Crop corners")
      drag = [
        x < (box[0] + box[2]) / 2 ? 0 : 2,
        y < (box[1] + box[3]) / 2 ? 1 : 3,
      ];
    c.onpointermove(e);
  };
  c.onpointermove = (e) => {
    if (!c.hasPointerCapture(e.pointerId)) return;
    const [x, y] = pos(e);
    if (sig) {
      ctx.lineTo(x, y);
      ctx.stroke();
      return;
    }
    if (Array.isArray(drag)) {
      const next = box.slice();
      next[drag[0]] = x;
      next[drag[1]] = y;
      if (next[2] > next[0] && next[3] > next[1]) box = next;
    } else if (drag === "Watermark") point = [x, y];
    else {
      g.save();
      g.beginPath();
      g.arc(x, y, c.width * Number(val("brush9"))/100, 0, 2 * Math.PI);
      g.clip();
      g.clearRect(0, 0, c.width, c.height);
      if (drag === "Restore") g.drawImage(original, 0, 0);
      g.restore();
    }
    paint();
  };
  button("Export PNG", () => {
    checkInput(ready, "Choose a photo first.");
    const out = document.createElement("canvas"),
      [x, y, r, b] = sig ? [0, 0, c.width, c.height] : box;
    out.width = r - x;
    out.height = b - y;
    paint(true);
    out.getContext("2d").drawImage(c, -x, -y);
    paint();
    out.toBlob((blob) =>
      downloadBlob(blob, sig ? "signature.png" : "crop.png"),
    );
  });
}
