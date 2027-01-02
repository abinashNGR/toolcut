import { withPDF, raster } from "./documents.js";
export function mountCode(initial, apex = false) {
  const vocabulary = (
    apex
      ? "public private class static void global with sharing trigger Database insert update delete upsert return System.debug String List Map Set Account Contact Opportunity SELECT FROM WHERE LIMIT Test.startTest Test.stopTest"
      : "import export const let var function class async await if else return for while switch case true false null new try catch throw console.log document.querySelector"
  ).split(" ");
  setup(
    '<div class="v4">' +
      area +
      '<div class="editorBar" id="completions"></div><pre aria-label="Highlighted code"></pre></div>',
    {
      "Format JSON": guarded(() => {
        box.value = JSON.stringify(JSON.parse(box.value), null, 2);
        paint();
        return "Formatted JSON";
      }),
      "Indent selection": () => {
        const a = box.selectionStart,
          b = box.selectionEnd;
        box.setRangeText(
          box.value.slice(a, b).replace(/^/gm, "    "),
          a,
          b,
          "select",
        );
        paint();
      },
      "Use result": () => show(input()),
      "Download code": () =>
        downloadBlob(new Blob([input()]), apex ? "Source.cls" : "code.txt"),
    },
  );
  const box = $("textarea"),
    preview = $(".v4 pre"),
    buttons = $("#completions");
  const docs = [initial], tabs = document.createElement("div");
  tabs.className = "editorBar";
  let active = 0;
  function switchFile(i) {
    docs[active] = box.value;
    active = i;
    box.dataset.file=String(i);
    box.value = docs[i];
    paint();
    tabs.replaceChildren();
    docs.forEach((_, index) => {
      const tab = document.createElement("button");
      tab.textContent = "File " + (index + 1);
      tab.setAttribute("aria-pressed", index === active);
      tab.onclick = () => switchFile(index);
      tabs.append(tab);
    });
    const plus = document.createElement("button");
    plus.textContent = "New file";
    plus.disabled = docs.length >= 8;
    plus.onclick = () => switchFile(docs.push("") - 1);
    tabs.append(plus);
    if (box.isConnected && document.activeElement?.closest('.editorBar')) box.focus({preventScroll:true});
  }
  box.before(tabs);
  if(apex){
    const compare=document.createElement("details");
    compare.innerHTML='<summary>Compare Apex versions</summary><textarea aria-label="Other Apex version" placeholder="Paste another version"></textarea><button>Compare versions</button><div class="diff9"></div>';
    box.after(compare);
    compare.querySelector("button").onclick=()=>{
      const a=box.value.split("\n",501),b=compare.querySelector("textarea").value.split("\n",501);
      compare.lastChild.replaceChildren();
      paintChanges172(compare.lastChild,a,b);
      if(a.length>500||b.length>500)toast("Showing the first 500 lines");
    };
    compare.oninput=()=>compare.lastChild.replaceChildren();
    box.addEventListener("input",compare.oninput);
  }
  const find=document.createElement("details");
  find.innerHTML='<summary>Find & replace</summary><div class="editorBar"><input aria-label="Find literal text" placeholder="Find"><input aria-label="Replacement text" placeholder="Replace with"><button>Find next</button><button>Replace all</button><span role="status"></span></div>';
  box.after(find);
  const [term,replacement]=find.querySelectorAll("input");
  const [next,replace]=find.querySelectorAll("button");
  const status=find.querySelector("span");
  next.onclick=()=>{
    if(!term.value)return;
    let at=box.value.indexOf(term.value,box.selectionEnd);
    if(at<0)at=box.value.indexOf(term.value);
    status.textContent=at<0?"No matches":"Match at character "+(at+1);
    if(at>=0){box.focus();box.setSelectionRange(at,at+term.value.length)}
  };
  replace.onclick=()=>{
    if(!term.value)return;
    const parts=box.value.split(term.value);
    if(box.value.length+(parts.length-1)*(replacement.value.length-term.value.length)>2000000){
      status.textContent="Result exceeds 2 million characters.";return;
    }
    box.value=parts.join(replacement.value);
    box.dispatchEvent(new Event("input",{bubbles:true}));
    status.textContent=(parts.length-1)+" replaced";
  };
  const outline=document.createElement("details");
  outline.innerHTML="<summary>Lines & folding</summary><div></div>";
  preview.after(outline);
  outline.ontoggle=()=>{if(outline.open)lineView()};
  function lineView(){
    const host=outline.lastChild;
    host.replaceChildren();
    const stack=[host];
    const lines=box.value.split("\n",1001);
    for(const [i,line] of lines.slice(0,1000).entries()){
      if(/^\s*[}\]]/.test(line)&&stack.length>1)stack.pop();
      const block=/[{\[]\s*$/.test(line)&&stack.length<50;
      const row=document.createElement(block?"summary":"div");
      row.textContent=(i+1)+"   "+line;
      if(block){
        const fold=document.createElement("details");fold.open=true;
        stack.at(-1).append(fold);fold.append(row);stack.push(fold);
      }else stack.at(-1).append(row);
    }
    if(lines.length>1000)host.append("First 1,000 lines shown.");
  }
  box.value = initial;
  switchFile(0);
  box.spellcheck = false;
  box.addEventListener("keydown",e=>{
    if(e.key!=="Enter"||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    const at=box.selectionStart,line=box.value.slice(box.value.lastIndexOf("\n",at-1)+1,at);
    const indent=line.match(/^[ \t]*/)[0]+(/[{[(]\s*$/.test(line)?"    ":"");
    if(!indent)return;
    e.preventDefault();
    box.setRangeText("\n"+indent,at,box.selectionEnd,"end");
    box.dispatchEvent(new Event("input",{bubbles:true}));
  });
  function paint() {
    const text = box.value.slice(0, 50000);
    if(outline.open)lineView();
    preview.replaceChildren();
    for (const token of text.match(
      /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'])*'|"(?:\\.|[^"])*"|\b\w+(?:\.\w+)?\b|[^\w]+?(?=[\w"'/]|$)|./g,
    ) || []) {
      if (vocabulary.includes(token) || /^\d+$/.test(token)) {
        const mark = document.createElement("mark");
        mark.textContent = token;
        preview.append(mark);
      } else if (/^['"/]/.test(token)) {
        const em = document.createElement("em");
        em.textContent = token;
        preview.append(em);
      } else preview.append(token);
    }
    if (text.length !== box.value.length)
      preview.append("\nPreview limited to 50,000 characters.");
    const end = box.selectionStart,
      word = box.value.slice(0, end).match(/[\w.]+$/)?.[0] || "";
    buttons.replaceChildren();
    if (word)
      for (const match of vocabulary
        .filter(
          (w) => w.toLowerCase().startsWith(word.toLowerCase()) && word !== w,
        )
        .slice(0, 5)) {
        const button = document.createElement("button");
        button.textContent = match;
        button.onclick = () => {
          box.setRangeText(match, end - word.length, end, "end");
          box.focus();
          box.dispatchEvent(new Event("input", { bubbles: true }));
        };
        buttons.append(button);
      }
  }
  box.oninput = box.onclick = paint;
}
export function register(add) {
  const editor = (name, desc, fn) => add("Editors", name, desc, fn);
  editor(
    "Code Editor",
    "Write JavaScript with highlighted preview and local keyword suggestions.",
    () => mountCode('const greeting = "Hello";\nconsole.log(greeting);'),
  );
  editor(
    "Markdown Studio",
    "Preview headings, lists, bold text and inline code as you type.",
    () => {
      setup('<div class="v4">' + area + '<div id="md"></div></div>', {
        "Download Markdown": () =>
          downloadBlob(new Blob([input()]), "notes.md"),
        "Export HTML": () =>
          downloadBlob(
            new Blob(
              ["<!doctype html><meta charset=utf-8>" + $("#md").innerHTML],
              { type: "text/html" },
            ),
            "notes.html",
          ),
        "Use result": () => show($("#md").innerHTML),
      });
      const box = $("textarea");
      box.value = "# My notes\n- **Review** the plan\n- Ship the update";
      box.oninput = () => {
        const preview = $("#md");
        preview.replaceChildren();
        let ul;
        for (const line of input().split("\n")) {
          const heading = line.match(/^(#{1,4}) /),
            bullet = /^[-*] /.test(line);
          if (!bullet) ul = null;
          if (bullet && !ul) {
            ul = document.createElement("ul");
            preview.append(ul);
          }
          const el = document.createElement(
            heading ? "h" + heading[1].length : bullet ? "li" : "p",
          );
          el.innerHTML = xmlSafe(line.replace(/^(#{1,4}|[-*]) /, ""))
            .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
            .replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>");
          (ul || preview).append(el);
        }
      };
      box.oninput();
    },
  );
  editor(
    "Rich Text Editor",
    "Write formatted notes. Paste as plain text and export HTML.",
    () => {
      const html = () => {
        const body = box.cloneNode(true);
        for (const el of body.querySelectorAll("*")) {
          if (
            ![
              "DIV",
              "P",
              "BR",
              "B",
              "I",
              "U",
              "STRONG",
              "EM",
              "UL",
              "OL",
              "LI",
              "H2","TABLE","TH","TD","TR","THEAD","TBODY",
            ].includes(el.tagName)
          )
            el.replaceWith(...el.childNodes);
          else for (const a of [...el.attributes]) el.removeAttribute(a.name);
        }
        return "<!doctype html><meta charset=utf-8><style>table{border-collapse:collapse}td,th{border:1px solid #777;padding:8px}</style>" + body.innerHTML;
      };
      setup(
        '<div class="v4"><div class="editorBar"></div><div contenteditable="true" role="textbox" aria-label="Document" aria-multiline="true"></div></div>',
        {
          "Insert table": () => {
            const table=document.createElement("table");
            for(let i=0;i<3;i++){
              const row=table.insertRow();
              for(let j=0;j<3;j++)row.insertCell().textContent=i?"…":"Column "+(j+1);
            }
            box.append(table,document.createElement("br"));
            box.focus();
          },
          "Print / Save PDF": () => {
            if(!box.innerText.trim())return show("Enter some text first.");
            document.body.classList.add("print10");
            try{window.print()}finally{document.body.classList.remove("print10")}
          },
          "Export HTML": () =>
            downloadBlob(
              new Blob([html()], { type: "text/html" }),
              "document.html",
            ),
          "Use result": () => show(box.innerText),
        },
      );
      const box = $("[contenteditable]");
      box.ondrop = (e) => e.preventDefault();
      box.onpaste = (e) => {
        e.preventDefault();
        document.execCommand(
          "insertText",
          false,
          e.clipboardData.getData("text/plain"),
        );
      };
      for (const [label, command] of Object.entries({
        Bold: "bold",
        Italic: "italic",
        Underline: "underline",
        Bullets: "insertUnorderedList",
        Numbering: "insertOrderedList",
        Undo: "undo",
        Redo: "redo",
      })) {
        const b = document.createElement("button");
        b.textContent = label;
        b.onmousedown = (e) => e.preventDefault();
        b.onclick = () => {
          box.focus();
          document.execCommand(command);
        };
        $(".editorBar").append(b);
      }
    },
  );
  editor(
    "Spreadsheet Studio",
    "Edit a local sheet. Use =SUM(A1:A3), =AVG(A1:A3) or =A1+B1. Export values to CSV.",
    () => {
      setup('<div class="v4"><div id="sheet"><table></table></div></div>', {
        "Add row": () => row(),
        Recalculate: () =>
          show(
            values()
              .map((r) => r.join(" | "))
              .join("\n"),
          ),
        "Export CSV": () => {
          const text = values()
            .map((r) =>
              r
                .map(
                  (v) =>
                    '"' +
                    String(v)
                      .replace(/^[=+@-](?!\d)/, "'$&")
                      .replaceAll('"', '""') +
                    '"',
                )
                .join(","),
            )
            .join("\r\n");
          downloadBlob(new Blob([text]), "sheet.csv");
        },
      });
      const cells = new Map(),
        table = $("#sheet table"),
        cols = "ABCDEF";
      table.innerHTML =
        "<tr><th></th>" +
        [...cols].map((x) => "<th>" + x + "</th>").join("") +
        "</tr>";
      const list=document.createElement("datalist");
      list.id="functions12";
      for(const fn of ["SUM","AVERAGE","COUNT","MEDIAN","STDEV","MIN","MAX","PRODUCT"]){
        const option=document.createElement("option");
        option.value="="+fn+"(A1:A2)";
        list.append(option);
      }
      table.after(list);
      function row() {
        const n = table.rows.length;
        if (n > 200) return show("200 row limit.");
        const tr = table.insertRow();
        tr.insertCell().textContent = n;
        for (const letter of cols) {
          const cell = document.createElement("input"),
            key = letter + n;
          cell.setAttribute("aria-label", key);
          cell.onfocus = () => {
            cell.value=cell.dataset.raw||"";
            for(const option of list.options)
              option.value=option.value.replace(/[A-F](?=\d)/g,letter);
          };
          cell.setAttribute("list",list.id);
          cell.oninput = () => (cell.dataset.raw = cell.value);
          cell.onblur = () => values();
          cells.set(key, cell);
          tr.insertCell().append(cell);
        }
      }
      function values() {
        const cache = new Map(),
          stack = new Set();
        function get(key) {
          if (cache.has(key)) return cache.get(key);
          if (!cells.has(key) || stack.has(key)) throw Error();
          const raw = cells.get(key).dataset.raw || "";
          if (!raw.startsWith("=")) return raw;
          stack.add(key);
          try {
            const formula = raw.toUpperCase().replace(/\s/g, ""),
              m = formula.match(
                /^=(SUM|AVG|COUNT|MIN|MAX|PRODUCT|MEDIAN|STDEV|AVERAGE)\(([A-F])(\d+):\2(\d+)\)$/,
              ),
              op = formula.match(/^=([A-F]\d+)([+*/-])([A-F]\d+)$/);
            let v = 0;
            if (m) {
              const [, fn, col, a, b] = m;
              if (+a < 1 || +b < +a || +b > 200) throw Error();
              const nums = [];
              for (let i = +a; i <= +b; i++) {
                const n = get(col + i);
                if (String(n).trim() !== "" && Number.isFinite(+n))
                  nums.push(+n);
              }
              if(fn==="MEDIAN"){
                nums.sort((a,b)=>a-b);
                const mid=Math.floor(nums.length/2);
                v=nums.length%2 ? nums[mid] : (nums[mid-1]+nums[mid])/2;
              } else if(fn==="STDEV"){
                if(nums.length<2)throw Error();
                const mean=nums.reduce((a,b)=>a+b,0)/nums.length;
                v=Math.sqrt(nums.reduce((s,n)=>s+(n-mean)**2,0)/(nums.length-1));
              } else v =
                fn === "COUNT"
                  ? nums.length
                  : fn === "MIN"
                    ? Math.min(...nums)
                    : fn === "MAX"
                      ? Math.max(...nums)
                      : fn === "PRODUCT"
                        ? nums.reduce((a, b) => a * b, 1)
                        : nums.reduce((a, b) => a + b, 0) /
                          (["AVG","AVERAGE"].includes(fn) ? nums.length : 1);
            } else if (op) {
              const a = +get(op[1]),
                b = +get(op[3]);
              v = { "+": a + b, "-": a - b, "*": a * b, "/": a / b }[op[2]];
            } else throw Error();
            if (!Number.isFinite(v)) throw Error();
            cache.set(key, v);
            return v;
          } finally {
            stack.delete(key);
          }
        }
        return Array.from({ length: table.rows.length - 1 }, (_, i) =>
          [...cols].map((l) => {
            const key = l + (i + 1),
              c = cells.get(key);
            try {
              c.value = get(key);
            } catch {
              c.value = "#ERROR";
            }
            return c.value;
          }),
        );
      }
      for (let i = 0; i < 8; i++) row();
      for (const [k, v] of Object.entries({
        A1: "20",
        A2: "30",
        A3: "=SUM(A1:A2)",
      }))
        cells.get(k).dataset.raw = v;
      values();
      const controls = document.createElement("div");
      controls.innerHTML =
        choice("Column", "col5", [...cols]) +
        choice("Sort displayed rows", "sort5", [
          "Original",
          "Ascending",
          "Descending",
        ]) +
        field("Contains", "filter5") +
        "<small>View only. Formulas and CSV keep original row numbers. Try MEDIAN, STDEV, AVERAGE, MIN, MAX, COUNT or PRODUCT.</small>";
      table.parentElement.before(controls);
      function sortView() {
        const col = cols.indexOf(val("col5")),
          term = val("filter5").toLowerCase();
        const rows = Array.from(table.rows).slice(1),
          mode = val("sort5");
        const value = (row) => row.querySelectorAll("input")[col].value;
        for (const r of rows) r.hidden = !value(r).toLowerCase().includes(term);
        rows.sort((a, b) =>
          mode === "Original"
            ? +a.cells[0].textContent - +b.cells[0].textContent
            : value(a).localeCompare(value(b), undefined, { numeric: true }) *
              (mode === "Ascending" ? 1 : -1),
        );
        for (const r of rows) table.tBodies[0].append(r);
      }
      controls.insertAdjacentHTML("beforeend",
        choice("Chart style","style12",["Bars","Line and values"]) +
        choice("Group by","group11",[...cols]) +
        choice("Pivot calculation","calc11",["Sum","Average","Count","Min","Max"]) +
        '<label>Highlight column at or above<input type="number" step="any" id="limit11" placeholder="Optional"></label>');
      $("#group11").selectedIndex=1;
      function highlight(){
        const limit=$("#limit11").valueAsNumber;
        for(const [key,cell] of cells){
          cell.classList.toggle("above11",key[0]===val("col5") && !!cell.value.trim() && +cell.value>=limit);
        }
      }
      controls.oninput = ()=>{sortView();highlight()};
      table.addEventListener("focusout",highlight);
      const sheets=[null], picker=document.createElement("select");
      picker.setAttribute("aria-label","Active sheet");
      picker.add(new Option("Sheet 1","0"));
      let current=0;
      const chart=document.createElement("div");
      chart.className="chart10";
      const bar=document.createElement("div");
      bar.className="deck5";
      bar.append(picker);
      controls.before(bar);
      table.parentElement.after(chart);
      function switchSheet(index){
        if(table.contains(document.activeElement))document.activeElement.blur();
        for(const cell of cells.values())cell.onblur=null;
        sheets[current]=Array.from(cells,([key,cell])=>[key,cell.dataset.raw||""]);
        current=index;
        picker.selectedIndex=index;
        $("#limit11").value="";
        cells.clear();
        while(table.rows.length>1)table.deleteRow(1);
        const saved=sheets[index];
        for(let i=0;i<(saved?saved.length/cols.length:8);i++)row();
        for(const [key,raw] of saved||[])cells.get(key).dataset.raw=raw;
        $("#sort5").selectedIndex=0;
        $("#filter5").value="";
        chart.replaceChildren();
        show("");
        values();
      }
      picker.onchange=()=>switchSheet(picker.selectedIndex);
      function action(label,run){
        const b=document.createElement("button");
        b.textContent=label;
        b.onclick=run;
        bar.append(b);
      }
      action("New sheet",()=>{
        if(sheets.length>=10)return show("Up to ten sheets per session.");
        sheets.push(null);
        picker.add(new Option("Sheet "+sheets.length,String(sheets.length-1)));
        switchSheet(sheets.length-1);
      });
      action("Pivot table",()=>{
        values();
        sortView();
        const groups=new Map(), fn=val("calc11"), col=val("col5"), group=val("group11");
        for(const row of Array.from(table.rows).slice(1)){
          if(row.hidden)continue;
          const id=row.cells[0].textContent, key=cells.get(group+id).value.trim(),
            raw=cells.get(col+id).value.trim();
          if(!key || !raw || !Number.isFinite(+raw))continue;
          if(!groups.has(key))groups.set(key,[]);
          groups.get(key).push(+raw);
        }
        chart.replaceChildren();
        if(!groups.size)return show("Choose a numeric column and a group column with labels.");
        const result=document.createElement("table"), head=result.createTHead().insertRow();
        for(const title of ["Group "+group,"Rows",fn+" of "+col]){
          const th=document.createElement("th");
          th.textContent=title;
          head.append(th);
        }
        const body=result.createTBody();
        for(const [label,nums] of groups){
          const sum=nums.reduce((s,n)=>s+n,0), tr=body.insertRow();
          const n={Sum:sum,Average:sum/nums.length,Count:nums.length,Min:Math.min(...nums),Max:Math.max(...nums)}[fn];
          for(const value of [label,nums.length,n])tr.insertCell().textContent=value;
        }
        chart.append(result);
        show("Visible rows with labels and numeric values");
      });
      action("Chart column",()=>{
        values();
        sortView();
        const col=val("col5");
        const rows=Array.from(table.rows).slice(1).filter(r=>!r.hidden)
          .map(r=>col+r.cells[0].textContent)
          .filter(k=>cells.get(k).value.trim() && Number.isFinite(+cells.get(k).value));
        const max=Math.max(1,...rows.map(k=>Math.abs(+cells.get(k).value)));
        chart.replaceChildren();
        if(!rows.length)return show("Choose a column with numeric values.");
        if($("#style12").selectedIndex && rows.length>1){
          const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
          svg.setAttribute("viewBox","0 0 600 160");
          svg.setAttribute("aria-label","Trend across visible rows");
          const line=document.createElementNS(svg.namespaceURI,"polyline");
          line.setAttribute("points",rows.map((key,i)=>
            (6+588*i/(rows.length-1))+","+(80-73*+cells.get(key).value/max)).join(" "));
          line.setAttribute("fill","none");
          line.setAttribute("stroke","var(--purple)");
          line.setAttribute("stroke-width","3");
          svg.append(line);
          chart.append(svg);
        }
        for(const key of rows){
          const n=+cells.get(key).value;
          const line=document.createElement("div"), fill=document.createElement("i");
          fill.style.width=(Math.abs(n)/max*100)+"%";
          fill.classList.toggle("negative",n<0);
          line.append(key+" · "+n,fill);
          chart.append(line);
        }
      });
      controls.addEventListener("input",()=>chart.replaceChildren());
      table.addEventListener("input",()=>chart.replaceChildren());
    },
  );
  for (const [name, photo] of [
    ["Design Canvas", false],
    ["Layered Image Editor", true],
  ]) {
    editor(
      name,
      "Add text, rectangles and image layers. Drag the selected layer, change its size and export PNG.",
      () => {
        const layers = [],
          undo = [],
          redo = [],
          images = new Set();
        const snapshot = () => ({
          active,
          layers: layers.map((l) => ({ ...l })),
        });
        function remember() {
          undo.push(snapshot());
          if (undo.length > 30) undo.shift();
          redo.length = 0;
          releaseUnused();
        }
        function releaseUnused() {
          const used = new Set(
            [
              ...layers,
              ...undo.flatMap((x) => x.layers),
              ...redo.flatMap((x) => x.layers),
            ].map((l) => l.image),
          );
          for (const img of images)
            if (!used.has(img)) {
              img.close();
              images.delete(img);
            }
        }
        function restore(from, to) {
          if (!from.length) return;
          to.push(snapshot());
          const state = from.pop();
          layers.splice(0, layers.length, ...state.layers);
          select(state.active);
        }

        let active = -1,
          drag, crop, stroke, corner;
        setup(
          '<div class="v4"><input type="file" aria-label="Image layer" accept="image/*">' +
            choice("Template", "template7", [
              "Custom",
              "Poster",
              "Announcement",
              "Quote",
            ]) +
            choice("Font", "font7", [
              "sans-serif",
              "serif",
              "monospace",
              "cursive",
            ]) +
            '<label>Layer opacity<input type="range" id="opacity7" min="5" max="100" value="100"></label><label>Photo contrast<input type="range" min="0" max="200" id="contrast7" value="100"></label>' +
            choice("Photo filter","photo12",["Original","Monochrome","Vintage","Cool","Vivid"]) +
            field("Text", "labelText", "Hello ToolCut") +
            field("Color", "ink", "#6542df", "color") +
            numeric("Size in pixels", "size", 72) +
            choice("Pointer tool","pointer10",["Move layer","Draw","Crop export"]) +
            numeric("Pen thickness","pen10",6) +
            '<div class="editorBar"></div><canvas width="1080" height="' +
            (photo ? 720 : 1080) +
            '" aria-label="Layer canvas"></canvas><label>Selected layer<select id="layers"></select></label></div>',
          {
            "Reset crop":()=>{crop=null;paint()},
            "Save PNG": async () => {
              paint(true);
              const out=document.createElement("canvas");
              const [x,y,w,h]=crop||[0,0,c.width,c.height];
              out.width=w;
              out.height=h;
              out.getContext("2d").drawImage(c,x,y,w,h,0,0,w,h);
              paint();
              downloadBlob(await canvasBlob(out), "design.png");
            },
          },
        );
        const c = $("canvas"),
          g = c.getContext("2d"),
          sel = $("#layers");
        function paint(exporting=false) {
          g.clearRect(0, 0, c.width, c.height);
          const refresh=!drag && !corner && !exporting && (!stroke || sel.options.length!==layers.length);
          if(refresh)sel.replaceChildren();
          layers.forEach((l, i) => {
            if(refresh)sel.add(new Option(i + 1 + " · " + l.kind + " " + (l.text || ""), i));
            g.save();
            g.globalAlpha = (l.opacity ?? 100) / 100;
            g.fillStyle = l.color;
            if (l.kind==="Drawing"){
              g.lineWidth=l.size;
              g.strokeStyle=l.color;
              g.lineJoin=g.lineCap="round";
              g.beginPath();
              g.moveTo(l.x,l.y);
              for(const [dx,dy] of l.points)g.lineTo(l.x+dx,l.y+dy);
              g.stroke();
            } else if (l.kind === "Text") {
              g.font = "bold " + l.size + "px " + (l.font || "sans-serif");
              g.textBaseline = "top";
              g.fillText(l.text, l.x, l.y);
            } else if (l.kind === "Rectangle")
              g.fillRect(l.x, l.y, l.size, l.size * 0.65);
            else if (l.kind === "Highlight") {
              g.globalAlpha *= 0.4;
              g.fillStyle = "#ffde40";
              g.fillRect(l.x, l.y, l.size, l.size * 0.24);
            } else if (l.kind === "Arrow") {
              g.strokeStyle = l.color;
              g.lineWidth = Math.max(3, l.size / 20);
              g.beginPath();
              g.moveTo(l.x, l.y);
              g.lineTo(l.x + l.size, l.y);
              g.lineTo(l.x + l.size * 0.75, l.y - l.size * 0.2);
              g.moveTo(l.x + l.size, l.y);
              g.lineTo(l.x + l.size * 0.75, l.y + l.size * 0.2);
              g.stroke();
            } else if (l.kind === "Blur") {
              const scratch = document.createElement("canvas");
              scratch.width = Math.max(1, Math.round(l.size / 18));
              scratch.height = Math.max(1, Math.round(l.size / 40));
              scratch
                .getContext("2d")
                .drawImage(
                  c,
                  l.x,
                  l.y,
                  l.size,
                  l.size * 0.45,
                  0,
                  0,
                  scratch.width,
                  scratch.height,
                );
              g.drawImage(scratch, l.x, l.y, l.size, l.size * 0.45);
            } else {
              g.filter = "contrast(" + (l.contrast ?? 100) + "%)" +
                [""," grayscale(1)"," sepia(.65) saturate(.8)"," hue-rotate(24deg) brightness(1.08)"," saturate(1.6)"][l.filter12||0];
              g.drawImage(
                l.image,
                l.x,
                l.y,
                l.size,
                (l.size * l.image.height) / l.image.width,
              );
            }
            g.restore();
          });
          if(crop && !exporting){
            const [x,y,w,h]=crop;
            g.save();
            g.fillStyle="#11152b77";
            g.beginPath();
            g.rect(0,0,c.width,c.height);
            g.rect(x,y,w,h);
            g.fill("evenodd");
            g.strokeStyle="#714cf0";
            g.lineWidth=2;
            g.strokeRect(x,y,w,h);
            g.restore();
          }
          if (drag && !exporting) {
            g.strokeStyle = "#8255ff";
            g.lineWidth = 2;
            g.setLineDash([10, 8]);
            g.beginPath();
            g.moveTo(c.width / 2, 0);
            g.lineTo(c.width / 2, c.height);
            g.moveTo(0, c.height / 2);
            g.lineTo(c.width, c.height / 2);
            g.stroke();
            g.setLineDash([]);
          }
          sel.selectedIndex = active;
        }
        function select(i) {
          active = i;
          const l = layers[i];
          if (l) {
            $("#font7").value = l.font || "sans-serif";
            $("#opacity7").value = l.opacity ?? 100;
            $("#photo12").selectedIndex=l.filter12||0;
            $("#contrast7").value = l.contrast ?? 100;
            $("#size").value = l.size;
            $("#ink").value = l.color;
            if (l.text) $("#labelText").value = l.text;
          }
          paint();
        }
        function insert(kind, image) {
          remember();
          if (image) images.add(image);
          const l = {
            kind,
            font: val("font7"),
            opacity: +val("opacity7"),
            contrast: +val("contrast7"),
            x: 70,
            y: 70,
            size: Math.max(1, Math.min(+val("size"), 3000)),
            color: val("ink"),
            text: kind === "Text" ? val("labelText") : "",
            image,
          };
          if (image) {
            l.x = l.y = 0;
            l.size = Math.min(c.width, (c.height * image.width) / image.height);
          }
          layers.push(l);
          select(layers.length - 1);
        }
        sel.onchange = () => select(sel.selectedIndex);
        $("#work input[type=file]").onchange = async (e) => {
          const f = e.target.files[0];
          if (!f) return;
          try {
            const image = await createImageBitmap(f);
            if (!c.isConnected || image.width * image.height > 24000000) {
              image.close();
              throw Error();
            }
            insert("Photo", image);
          } catch {
            if (c.isConnected)
              show("Choose a valid photo up to 24 megapixels.");
          }
        };
        for (const [label, fn] of Object.entries({
          Undo: () => restore(undo, redo),
          Redo: () => restore(redo, undo),
          "Add arrow": () => insert("Arrow"),
          "Add highlight": () => insert("Highlight"),
          "Blur area": () => insert("Blur"),
          "Add text": () => insert("Text"),
          "Add rectangle": () => insert("Rectangle"),
          Apply: () => {
            const l = layers[active];
            if (l) {
              remember();
              l.font = val("font7");
              l.opacity = +val("opacity7");
              l.filter12=$("#photo12").selectedIndex;
              l.contrast = +val("contrast7");
              l.size = Math.max(1, Math.min(+val("size"), 3000));
              l.color = val("ink");
              if (l.kind === "Text") l.text = val("labelText");
              paint();
            }
          },
          "Bring forward": () => {
            if (active >= 0 && active < layers.length - 1) {
              remember();
              layers.splice(active + 1, 0, layers.splice(active, 1)[0]);
              select(active + 1);
            }
          },
          "Send back": () => {
            if (active > 0) {
              remember();
              layers.splice(active - 1, 0, layers.splice(active, 1)[0]);
              select(active - 1);
            }
          },
          Remove: () => {
            if (active >= 0) {
              remember();
              layers.splice(active, 1);
              select(layers.length - 1);
            }
          },
        })) {
          const b = document.createElement("button");
          b.textContent = label;
          b.onclick = fn;
          $(".editorBar").append(b);
        }
        const pos = (e) => [
          (e.offsetX * c.width) / c.clientWidth,
          (e.offsetY * c.height) / c.clientHeight,
        ];
        c.onpointerdown = (e) => {
          if(!e.isPrimary)return;
          const start=pos(e);
          if(val("pointer10")==="Crop export"){
            corner=start;
            c.setPointerCapture(e.pointerId);
            return;
          }
          if(val("pointer10")==="Draw"){
            remember();
            stroke={kind:"Drawing",x:start[0],y:start[1],points:[[0,0]],color:val("ink"),opacity:+val("opacity7"),size:Math.min(100,Math.max(1,+val("pen10")))};
            layers.push(stroke);
            select(layers.length-1);
            c.setPointerCapture(e.pointerId);
            return;
          }
          const l = layers[active];
          if (!l) return;
          const [x, y] = pos(e);
          remember();
          drag = [x - l.x, y - l.y];
          c.setPointerCapture(e.pointerId);
        };
        let scheduled;
        function queuePaint(){
          if(!scheduled)scheduled=requestAnimationFrame(()=>{
            scheduled=null;
            if(c.isConnected)paint();
          });
        }
        c.onpointermove = (e) => {
          if(!e.isPrimary)return;
          if(stroke || corner){
            const [u,v]=pos(e), x=Math.max(0,Math.min(c.width,u)), y=Math.max(0,Math.min(c.height,v));
            if(stroke)stroke.points.push([x-stroke.x,y-stroke.y]);
            else crop=[Math.floor(Math.min(x,corner[0])),Math.floor(Math.min(y,corner[1])),Math.max(1,Math.floor(Math.abs(x-corner[0]))),Math.max(1,Math.floor(Math.abs(y-corner[1])))];
            queuePaint();
            return;
          }
          if (drag && layers[active]) {
            const [x, y] = pos(e);
            const snap = (pos, center) =>
              Math.abs(pos - center) < 10 ? center : pos;
            layers[active].x = snap(x - drag[0], c.width / 2);
            layers[active].y = snap(y - drag[1], c.height / 2);
            queuePaint();
          }
        };
        c.onlostpointercapture = () => {
          drag = stroke = corner = null;
          cancelAnimationFrame(scheduled);
          scheduled=null;
          paint();
        };
        c.style.maxHeight = "none";
        c.style.touchAction = "none";
        $("#template7").onchange = (e) => {
          const colors = {
            Poster: ["#221657", "#bfffe1"],
            Announcement: ["#fff2cd", "#1b3054"],
            Quote: ["#123a36", "#ffdda8"],
          }[e.target.value];
          if (!colors) return;
          remember();
          layers.splice(
            0,
            layers.length,
            { kind: "Rectangle", x: 0, y: 0, size: 1700, color: colors[0] },
            { kind: "Rectangle", x: 72, y: 125, size: 58, color: colors[1] },
            {
              kind: "Text",
              x: 72,
              y: 210,
              text: val("labelText"),
              font: e.target.value === "Quote" ? "serif" : val("font7"),
              size: 64,
              color: colors[1],
            },
          );
          select(2);
        };
        if (!photo) {
          layers.push({
            kind: "Rectangle",
            x: 0,
            y: 0,
            color: "#211c45",
            size: 1700,
          });
          $("#ink").value = "#cbffbf";
          insert("Text");
        }
        undo.length = 0;
        cleanup = () => images.forEach((img) => img.close());
      },
    );
  }
  editor(
    "PDF Desk",
    "Preview a page, place text or highlights and rotate pages. Save a copy. Use highlights for emphasis only.",
    () => {
      let file,
        index = 0,
        total = 0,
        marks = [],
        rotations = {},
        rev = 0;
      setup(
        '<div class="v4"><input type="file" accept=".pdf" aria-label="Open PDF">' +
          choice("Place on click", "mark", [
            "Text",
            "Highlight",
            "Redact",
            "Image",
            "Typed signature",
            "Freehand",
            "Rectangle",
            "Ellipse",
            "Text field",
            "Checkbox",
          ]) +
          field("Label or typed signature", "caption", "Reviewed") +
          '<details><summary>Image and redaction settings</summary><label>Stamp image<input id="stamp5" type="file" accept="image/png,image/jpeg"></label>' +
          numeric("Width in points", "width5", 110) +
          numeric("Height in points", "height5", 22) +
          "</details><small>Click to place, then drag to reposition. For a handwritten signature, <a href='#studio/Signature' target='_blank' rel='noopener'>draw a PNG</a> and use Image. Freehand, rectangle and ellipse stamps flatten the file. Redaction replaces covered pixels in a new, flattened PDF. Review every page before sharing. Image and signature stamps also flatten the file.</small>" +
          '<canvas aria-label="PDF preview" width="540" height="80"></canvas></div>',
        {
          "Load form fields": runAsync(async () => {
            checkInput(file && total, "Choose a PDF first.");
            const src = file,
              lib = await library("PDFLib", "pdf-lib.min"),
              doc = await lib.PDFDocument.load(await file.arrayBuffer());
            if (file !== src) return;
            formBox.replaceChildren();
            for (const f of doc.getForm().getFields()) {
              const check = f instanceof lib.PDFCheckBox;
              if (!check && !(f instanceof lib.PDFTextField)) continue;
              const label = document.createElement("label"),
                input = document.createElement("input");
              input.dataset.field = f.getName();
              input.type = check ? "checkbox" : "text";
              if (check) input.checked = f.isChecked();
              else input.value = f.getText() || "";
              input.disabled = f.isReadOnly();
              label.append(f.getName(), input);
              formBox.append(label);
            }
            return (
              formBox.children.length +
              " text or checkbox fields found. Save PDF to keep edits."
            );
          }),
          Previous: () => {
            if (index > 0) {
              index--;
              paint();
            }
          },
          Next: () => {
            if (index + 1 < total) {
              index++;
              paint();
            }
          },
          "Rotate right": () => {
            rotations[index] = ((rotations[index] || 0) + 90) % 360;
            paint();
          },
          Undo: () => {
            marks.pop()?.image?.close();
            paint();
          },
          "Save PDF": runAsync(async () => {
            checkInput(file && total, "Load a PDF first.");
            const { PDFDocument, rgb, degrees } = await library(
                "PDFLib",
                "pdf-lib.min",
              ),
              doc = await PDFDocument.load(await file.arrayBuffer());
            const added = marks.filter(isField);
            const flatten = marks.some(
              (m) => !isField(m) && !["Text", "Highlight"].includes(m.kind),
            );
            const controls = [
              ...formBox.querySelectorAll("input:not(:disabled)"),
            ];
            if (flatten) {
              checkInput(
                !added.length && !controls.length,
                "Form editing requires an interactive PDF. Save fields separately before adding flattened marks.",
              );
              const output = await PDFDocument.create(),
                snapshot = marks.slice(),
                angles = { ...rotations };
              await withPDF(async (pdf) => {
                for (let i = 0; i < pdf.numPages; i++) {
                  const page = await pdf.getPage(i + 1),
                    v = page.getViewport({
                      scale: 2,
                      rotation: (page.rotate + (angles[i] || 0)) % 360,
                    });
                  checkInput(
                    v.width * v.height < 20000000,
                    "Page too large to flatten.",
                  );
                  const buffer = document.createElement("canvas");
                  buffer.width = Math.ceil(v.width);
                  buffer.height = Math.ceil(v.height);
                  const ctx = buffer.getContext("2d");
                  await page.render({ canvasContext: ctx, viewport: v })
                    .promise;
                  drawMarks(ctx, v, i, snapshot);
                  const png = await output.embedPng(
                    await (
                      await new Promise((resolve) => buffer.toBlob(resolve))
                    ).arrayBuffer(),
                  );
                  output
                    .addPage([buffer.width / 2, buffer.height / 2])
                    .drawImage(png, {
                      x: 0,
                      y: 0,
                      width: buffer.width / 2,
                      height: buffer.height / 2,
                    });
                  buffer.width = buffer.height = 1;
                  show("Flattened page " + (i + 1) + " of " + pdf.numPages);
                }
              }, file);
              downloadBlob(
                new Blob([await output.save()], { type: "application/pdf" }),
                "flattened.pdf",
              );
              return "Flattened PDF saved. Verify all redactions before sharing.";
            }
            if (controls.length || added.length) {
              const form = doc.getForm();
              for (const el of controls) {
                const key = el.dataset.field;
                if (el.type === "checkbox") {
                  const cb = form.getCheckBox(key);
                  el.checked ? cb.check() : cb.uncheck();
                } else form.getTextField(key).setText(el.value);
              }
              for (const m of added) {
                const field =
                  m.kind === "Checkbox"
                    ? form.createCheckBox(m.text)
                    : form.createTextField(m.text);
                field.addToPage(doc.getPage(m.page), {
                  x: m.x,
                  y: m.y,
                  width: m.width,
                  height: m.height,
                  borderWidth: 1,
                });
              }
            }
            for (const m of marks) {
              if (isField(m)) continue;
              const page = doc.getPage(m.page);
              if (m.kind === "Text")
                page.drawText(m.text, {
                  x: m.x,
                  y: m.y,
                  size: 14,
                  color: rgb(0.22, 0.12, 0.55),
                });
              else
                page.drawRectangle({
                  x: m.x,
                  y: m.y,
                  width: 110,
                  height: 17,
                  color: rgb(1, 0.85, 0.1),
                  opacity: 0.38,
                });
            }
            doc
              .getPages()
              .forEach((p, i) =>
                p.setRotation(
                  degrees((p.getRotation().angle + (rotations[i] || 0)) % 360),
                ),
              );
            downloadBlob(
              new Blob([await doc.save()], { type: "application/pdf" }),
              "edited.pdf",
            );
            return "Saved " + marks.length + " annotations.";
          }),
        },
      );
      const c = $("canvas"),
        g = c.getContext("2d");
      const formBox = document.createElement("section");
      formBox.className = "fields7";
      c.before(formBox);
      const isField = (m) => ["Text field", "Checkbox"].includes(m.kind);
      function drawMarks(ctx, v, page, list) {
        for (const m of list
          .filter((x) => x.page === page)
          .sort(
            (a, b) => Number(a.kind === "Redact") - Number(b.kind === "Redact"),
          )) {
          ctx.save();
          ctx.transform(...v.transform);
          ctx.translate(m.x, m.y);
          ctx.scale(1, -1);
          ctx.fillStyle = "#382080";
          if (m.kind === "Freehand") {
            ctx.beginPath();
            ctx.strokeStyle="#382080";
            ctx.lineWidth=2;
            ctx.lineCap=ctx.lineJoin="round";
            ctx.moveTo(0,0);
            for (const [dx,dy] of m.points) ctx.lineTo(dx,-dy);
            ctx.stroke();
          } else if (m.kind === "Image")
            ctx.drawImage(m.image, 0, -m.height, m.width, m.height);
          else if (isField(m) || m.kind === "Rectangle") {
            ctx.strokeStyle = "#5842da";
            ctx.strokeRect(0, -m.height, m.width, m.height);
            if (isField(m)) ctx.fillText(m.text, 2, -5, m.width - 3);
          } else if (m.kind === "Ellipse") {
            ctx.strokeStyle = "#5842da";
            ctx.beginPath();
            ctx.ellipse(
              m.width / 2,
              -m.height / 2,
              m.width / 2,
              m.height / 2,
              0,
              0,
              Math.PI * 2,
            );
            ctx.stroke();
          } else if (m.kind === "Redact") {
            ctx.fillStyle = "#000";
            ctx.fillRect(-1, -m.height - 1, m.width + 2, m.height + 2);
          } else if (m.kind === "Highlight") {
            ctx.fillStyle = "#ffdb1a66";
            ctx.fillRect(0, -17, 110, 17);
          } else {
            ctx.font =
              m.kind === "Text" ? "14px sans-serif" : "italic 23px cursive";
            ctx.fillText(m.text, 0, 0);
          }
          ctx.restore();
        }
      }
      let view,
        backdrop,
        drag,
        ignoreClick = false;
      c.style.touchAction = "none";
      c.style.maxHeight = "none";
      function pdfPoint(e) {
        return view.convertToPdfPoint(
          (e.offsetX * c.width) / c.clientWidth,
          (e.offsetY * c.height) / c.clientHeight,
        );
      }
      c.onpointerdown = (e) => {
        ignoreClick = false;
        if (!view) return;
        const [x, y] = pdfPoint(e);
        if (val("mark")==="Freehand") {
          ignoreClick=true;
          const ink={kind:"Freehand",page:index,x,y,points:[[0,0]]};
          marks.push(ink);
          drag={ink};
          c.setPointerCapture(e.pointerId);
          return;
        }
        const mark = marks
          .slice()
          .reverse()
          .find((m) => {
            const wide = m.kind === "Text" || m.kind === "Typed signature";
            const w = wide
              ? Math.max(12, m.text.length * 9)
              : m.kind === "Highlight"
                ? 110
                : m.width;
            const h = wide ? 25 : m.kind === "Highlight" ? 17 : m.height;
            return (
              m.page === index &&
              x >= m.x - 4 &&
              x <= m.x + w + 4 &&
              y >= m.y - 4 &&
              y <= m.y + h + 4
            );
          });
        if (mark) {
          c.setPointerCapture(e.pointerId);
          drag = { mark, dx: x - mark.x, dy: y - mark.y };
          ignoreClick = true;
        }
      };
      c.onpointermove = (e) => {
        if (!drag || !view) return;
        const [x, y] = pdfPoint(e);
        if(drag.ink){
          const ink=drag.ink;
          const [dx,dy]=ink.points.at(-1);
          ink.points.push([x-ink.x,y-ink.y]);
          g.save();
          g.transform(...view.transform);
          g.lineWidth=2;
          g.lineCap="round";
          g.strokeStyle="#382080";
          g.beginPath();
          g.moveTo(ink.x+dx,ink.y+dy);
          g.lineTo(x,y);
          g.stroke();
          g.restore();
          return;
        }
        drag.mark.x = Math.max(
          view.viewBox[0],
          Math.min(view.viewBox[2] - 1, x - drag.dx),
        );
        drag.mark.y = Math.max(
          view.viewBox[1],
          Math.min(view.viewBox[3] - 1, y - drag.dy),
        );
        g.drawImage(backdrop, 0, 0);
        drawMarks(g, view, index, marks);
      };
      c.onlostpointercapture = () => {
        if(drag?.ink) show("Page "+(index+1)+" · "+marks.length+" annotations");
        drag=null;
      };

      async function paint() {
        if (!file) return;
        const id = ++rev;
        view = null;
        try {
          await withPDF(async (doc) => {
            const page = await doc.getPage(index + 1),
              v = page.getViewport({
                scale: 1.4,
                rotation: (page.rotate + (rotations[index] || 0)) % 360,
              });
            checkInput(v.width * v.height < 20000000, "Page too large.");
            if (id !== rev) return;
            const buffer = document.createElement("canvas");
            buffer.width = v.width;
            buffer.height = v.height;
            await page.render({
              canvasContext: buffer.getContext("2d"),
              viewport: v,
            }).promise;
            if (id !== rev || !c.isConnected) return;
            total = doc.numPages;
            view = v;
            c.width = buffer.width;
            c.height = buffer.height;
            backdrop = buffer;
            g.drawImage(buffer, 0, 0);
            drawMarks(g, v, index, marks);
            show(
              "Page " +
                (index + 1) +
                " / " +
                total +
                " · " +
                marks.length +
                " annotations",
            );
          }, file);
        } catch (e) {
          if (c.isConnected && id === rev) show(e.message);
        }
      }
      $("#work input[type=file]").onchange = (e) => {
        rev++;
        view = null;
        file = e.target.files[0];
        index = total = 0;
        marks.forEach((m) => m.image?.close());
        marks = [];
        formBox.replaceChildren();
        backdrop = null;
        rotations = {};
        g.clearRect(0, 0, c.width, c.height);
        paint();
      };
      c.onclick = async (e) => {
        if (!view || ignoreClick) return;
        const [x, y] = view.convertToPdfPoint(
          (e.offsetX * c.width) / c.clientWidth,
          (e.offsetY * c.height) / c.clientHeight,
        );
        const kind = val("mark"),
          width = +val("width5"),
          height = +val("height5"),
          revision = rev;
        if (!(width > 0 && height > 0 && width <= 5000 && height <= 5000))
          return show("Use sizes between 1 and 5000 points.");
        let image;
        if (kind === "Image") {
          try {
            image = await createImageBitmap($("#stamp5").files[0]);
          } catch {
            return show("Choose a stamp image first.");
          }
          if (revision !== rev) return;
        }
        if (
          isField({ kind }) &&
          (!val("caption") ||
            marks.some((m) => isField(m) && m.text === val("caption")))
        )
          return show("Give each form field a unique label.");
        marks.push({
          image,
          width: kind === "Checkbox" ? height : width,
          height,
          page: index,
          x,
          y,
          text: val("caption"),
          kind,
        });
        paint();
      };
    },
  );
  editor(
    "Video Timeline",
    "Mark and arrange clip ranges from one video. Export in real time as WebM in supported browsers.",
    () => {
      const sources=[];
      let src, player, audio, frame,
        parts = [],
        stream,
        rec,
        stopped = false;
      setup(
        '<div class="v4"><input type="file" accept="video/*" multiple aria-label="Video"><label>Source clip<select id="source10"></select></label><video controls playsinline></video>' +
          numeric("In seconds", "vin", 0) +
          numeric("Out seconds", "vout", 1) +
          field("Text overlay for this clip","caption10") +
          "<small>Select all source videos together. Add ranges from each source in playback order. Replacing the file selection clears clips. Keep this tab open during export.</small>" +
          choice("Audio", "soundtrack", ["Keep", "Mute"]) +
          '<ol id="ranges"></ol></div>',
        {
          "Set in": () => ($("#vin").value = v.currentTime.toFixed(3)),
          "Set out": () => ($("#vout").value = v.currentTime.toFixed(3)),
          "Add clip": guarded(() => {
            const a = +val("vin"),
              b = +val("vout");
            checkInput(
              a >= 0 && b > a && b <= v.duration + 0.001,
              "Choose a valid range.",
            );
            parts.push([a,b,src,val("caption10"),$("#source10").selectedOptions[0].textContent]);
            list();
            return parts.length + " clips";
          }),
          "Export WebM": runAsync(async () => {
            checkInput(
              parts.length &&
                HTMLCanvasElement.prototype.captureStream &&
                window.MediaRecorder &&
                MediaRecorder.isTypeSupported("video/webm"),
              "Add clips in a browser with WebM capture support.",
            );
            const cuts = parts.slice();
            checkInput(
              cuts.reduce((n, [a, b]) => n + b - a, 0) <= 300,
              "Use up to 5 minutes.",
            );
            const chunks = [];
            v.pause();
            v.controls = false;
            const controls = Array.from(
              $("#work").querySelectorAll("button,input,select"),
            );
            controls.forEach((x) => (x.disabled = true));
            try {
              const canvas=document.createElement("canvas");
              const scale=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight));
              canvas.width=Math.max(2,2*Math.round(v.videoWidth*scale/2));
              canvas.height=Math.max(2,2*Math.round(v.videoHeight*scale/2));
              const g=canvas.getContext("2d"), w=canvas.width, h=canvas.height;
              player=document.createElement("video");
              player.playsInline=true;
              stream=canvas.captureStream(30);
              if(val("soundtrack")==="Keep"){
                audio=new AudioContext();
                const dest=audio.createMediaStreamDestination();
                audio.createMediaElementSource(player).connect(dest);
                stream.addTrack(dest.stream.getAudioTracks()[0]);
                await audio.resume();
              }else player.muted=true;
              function renderFrame(caption){
                if(stopped)return;
                const scale=Math.min(w/player.videoWidth,h/player.videoHeight);
                const width=player.videoWidth*scale,height=player.videoHeight*scale;
                g.fillStyle="#080912";
                g.fillRect(0,0,w,h);
                g.drawImage(player,(w-width)/2,(h-height)/2,width,height);
                if(caption){
                  g.fillStyle="#000b";
                  g.fillRect(0,h*.77,w,h*.17);
                  g.font="bold "+Math.max(10,h*.068)+"px sans-serif";
                  g.fillStyle="white";
                  g.textAlign="center";
                  g.fillText(caption,w/2,h*.88,w*.92);
                }
                frame=requestAnimationFrame(()=>renderFrame(caption));
              }
              rec = new MediaRecorder(stream, { mimeType: "video/webm" });
              rec.ondataavailable = (e) => chunks.push(e.data);
              const done = new Promise((resolve) => (rec.onstop = resolve));
              for (const [a,b,url,caption] of cuts) {
                if(stopped)return;
                if(player.src!==url){
                  await new Promise((resolve,reject)=>{
                    player.onloadedmetadata=resolve;
                    player.onerror=()=>reject(Error("Unable to load video."));
                    player.src=url;
                  });
                }
                if(stopped)return;
                player.currentTime=a;
                await player.play();
                if(stopped)return;
                renderFrame(caption);
                if (rec.state === "inactive") rec.start();
                else rec.resume();
                await new Promise((resolve) => {
                  function check() {
                    if (stopped || player.ended || player.paused || player.currentTime >= b)
                      resolve();
                    else setTimeout(check, 25);
                  }
                  check();
                });
                if (stopped) return;
                if (rec.state === "recording") rec.pause();
                player.pause();
                cancelAnimationFrame(frame);
              }
              if (rec.state !== "inactive") rec.stop();
              await done;
              if (!stopped)
                downloadBlob(
                  new Blob(chunks, { type: "video/webm" }),
                  "timeline.webm",
                );
              return "Export complete.";
            } finally {
              v.controls = true;
              controls.forEach((x) => (x.disabled = false));
              release();
            }
          }),
        },
      );
      const v = $("video");
      function list() {
        const el = $("#ranges");
        el.replaceChildren();
        parts.forEach(([a,b,url,caption,name],i) => {
          const row = document.createElement("li");
          row.textContent = name+" · "+a+" – "+b+" s "+caption+" ";
          const del = document.createElement("button");
          del.textContent = "Remove";
          del.onclick = () => {
            parts.splice(i, 1);
            list();
          };
          row.append(del);
          if (i) {
            const up = document.createElement("button");
            up.textContent = "Move up";
            up.onclick = () => {
              parts.splice(i - 1, 0, parts.splice(i, 1)[0]);
              list();
            };
            row.append(up);
          }
          el.append(row);
        });
      }
      function release() {
        cancelAnimationFrame(frame);
        if(player){
          player.pause();
          player.removeAttribute("src");
          player.load();
          player=null;
        }
        if(audio){audio.close();audio=null}
        v.pause();
        if (rec && rec.state !== "inactive") rec.stop();
        stream?.getTracks().forEach((t) => t.stop());
      }
      $("#work input[type=file]").onchange = (e) => {
        release();
        parts = [];
        list();
        sources.splice(0).forEach(url=>URL.revokeObjectURL(url));
        const select=$("#source10");
        select.replaceChildren();
        for(const f of e.target.files){
          sources.push(URL.createObjectURL(f));
          select.add(new Option(f.name));
        }
        select.onchange();
      };
      $("#source10").onchange=()=>{
        src=sources[$("#source10").selectedIndex];
        $("#vin").value=0;
        if(src)v.src=src;
        else {v.removeAttribute("src");v.load()}
      };
      v.onloadedmetadata = () => {
        if (Number.isFinite(v.duration)) $("#vout").value = v.duration;
      };
      cleanup = () => {
        stopped = true;
        release();
        sources.splice(0).forEach(url=>URL.revokeObjectURL(url));
      };
    },
  );
}
