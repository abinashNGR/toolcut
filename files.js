export function register(add,games){
function registerFiles() {
  add("Utilities", "QR Generator", "Turn text or a link into a PNG", () => {
    fileTask(area +
      choice("Module shape","shape18",["Square","Rounded"]) +
      choice("QR palette","palette173",["Custom","Classic","Ocean","Berry"]) +
      field("Foreground", "ink9", "#000000", "color") +
      field("Background", "paper9", "#ffffff", "color") +
      choice("Export format","qrFormat172",["PNG","SVG"]) +
      choice("Pixels per module", "scale9", ["6", "12", "20"]) +
      '<label>Optional logo (PNG or JPEG)<input type="file" id="logo9" accept="image/png,image/jpeg"></label><small>Test the exported QR before printing.</small>', "Create QR", async () => {
      const text = input();
      if (!text.trim()) throw Error("Enter text or a link.");
      const qr = await library("qrcode", "qrcode");
      qr.stringToBytes = qr.stringToBytesFuncs["UTF-8"];
      const logo = $("#logo9").files[0], step = +val("scale9");
      const light = hex => hex.slice(1).match(/../g).reduce((total,pair,i)=>{
        const x = parseInt(pair,16)/255;
        return total+[.2126,.7152,.0722][i]*(x<=.04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
      },0);
      const ink = val("ink9"), paper = val("paper9");
      checkInput((light(paper)+.05)/(light(ink)+.05)>=4.5,"Use darker ink and a lighter background.");
      const code = qr(0, logo ? "H" : "M");
      code.addData(text);
      try {
        code.make();
      } catch {
        throw Error("Shorten the text and try again.");
      }
      const size = code.getModuleCount(),
        c = document.createElement("canvas"),
        ctx = c.getContext("2d");
      c.width = c.height = (size + 8) * step;
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = ink;
      const rounded=(x,y)=>val("shape18")==="Rounded"&&!((x<8&&y<8)||(x>=size-8&&y<8)||(x<8&&y>=size-8));
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++)
          if(code.isDark(y,x)){
            if(rounded(x,y)&&ctx.roundRect){ctx.beginPath();ctx.roundRect((x+4)*step,(y+4)*step,step,step,step*.28);ctx.fill()}
            else ctx.fillRect((x+4)*step,(y+4)*step,step,step);
          }
      if(val("qrFormat172")==="SVG"){
        checkInput(!logo,"Choose PNG for a QR with a logo.");
        const side=size+8;
        let path="";
        for(let y=0;y<size;y++)for(let x=0;x<size;x++)
          if(code.isDark(y,x))path+="M"+(x+4)+" "+(y+4)+(rounded(x,y)?"m.28 0h.44q.28 0 .28 .28v.44q0 .28-.28 .28h-.44q-.28 0-.28-.28v-.44q0-.28 .28-.28z":"h1v1h-1Z");
        const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+c.width+'" height="'+c.height+'" viewBox="0 0 '+side+' '+side+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="'+paper+'"/><path fill="'+ink+'" d="'+path+'"/></svg>';
        return [new Blob([svg],{type:"image/svg+xml"}),"qr.svg",c];
      }
      if (logo) {
        checkInput(logo.size <= 4000000, "Use a logo under 4 MB.");
        const im = await createImageBitmap(logo);
        const span = Math.floor(size * .16)*step, center = c.width/2;
        const ratio = span/Math.max(im.width,im.height);
        ctx.fillStyle = paper;
        ctx.fillRect(center-span/2-step/2,center-span/2-step/2,span+step,span+step);
        ctx.drawImage(im,center-im.width*ratio/2,center-im.height*ratio/2,im.width*ratio,im.height*ratio);
        im.close();
      }
      return [await canvasBlob(c), "qr.png", c];
    });
    $("#palette173").onchange=()=>{
      const pair=[null,["#000000","#ffffff"],["#103455","#e6faff"],["#641438","#fff5fa"]][$("#palette173").selectedIndex];
      if(pair)[$("#ink9").value,$("#paper9").value]=pair;
    };
    for(const id of ["#ink9","#paper9"])$(id).oninput=()=>$("#palette173").selectedIndex=0;
  });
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
      fileTask(imageInput + params + (name==="Passport Photo Maker"?"":'<label><input type="checkbox" id="alpha171" '+(name==="Image Converter"?"":"checked")+'> Preserve transparency (PNG or WebP)</label>'), "Preview", async () => {
        const file = $("[type=file]").files[0];
        if (!file) throw Error("Choose a photo.");
        const fmt = $("#format") ? val("format").toLowerCase() : "png";
        const w = $("#w")?.valueAsNumber,
          h = $("#h")?.valueAsNumber,
          x = $("#x")?.valueAsNumber,
          y = $("#y")?.valueAsNumber;
        const alpha=fmt!=="jpeg" && !!$("#alpha171")?.checked;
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
            c = resize(img, w, h, x, y, w, h,alpha);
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
          } else c = resize(img, w ?? img.width, h ?? img.height,0,0,img.width,img.height,alpha);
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
        async ({signal,progress}) => {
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
          for (const [index,file] of files.entries()) {
            signal.throwIfAborted();
            progress(index,files.length);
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
          signal.throwIfAborted();
          progress(files.length,files.length);
          return [
            new Blob([await doc.save()], { type: "application/pdf" }),
            "toolcut.pdf",
          ];
        },
      ),
    );
  }
}

registerFiles();
}
