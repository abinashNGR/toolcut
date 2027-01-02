export function register(add, games) {
  const tools = [
    ["JSON Formatter", "Format and validate JSON", "json", "#8251ee", jsonTool],
    [
      "Image Compressor",
      "Reduce image file size",
      "image",
      "#219e77",
      compress,
    ],
    ["Word Counter", "Count words and characters", "text", "#3881f2", count],
    [
      "Password Generator",
      "Create strong passwords",
      "key",
      "#ee8734",
      password,
    ],
    [
      "Percentage Calculator",
      "Calculate a percentage of a value",
      "calc",
      "#ec5387",
      percentage,
    ],
    ["Base64 Converter", "Encode and decode text", "code", "#079eb7", base64],
    ["Stopwatch", "Track time and record laps", "clock", "#9052ee", stopwatch],
    [
      "Case Converter",
      "Change text to different cases",
      "type",
      "#e06643",
      cases,
    ],
    [
      "Random Picker",
      "Pick a random item from a list",
      "bolt",
      "#3879ed",
      picker,
    ],
    ["UUID Generator", "Generate a unique identifier", "code", "#199976", uuid],
  ];
  const categoryByName = {
    "JSON Formatter": "Developer",
    "Image Compressor": "Images",
    "Word Counter": "Text",
    "Password Generator": "Utilities",
    "Percentage Calculator": "Calculators",
    "Base64 Converter": "Developer",
    Stopwatch: "Productivity",
    "Case Converter": "Text",
    "Random Picker": "Utilities",
    "UUID Generator": "Developer",
  };
  for (const [name, desc, id, color, run] of tools)
    add(categoryByName[name], name, desc, run, id, color);
  function jsonTool() {
    function format(n) {
      $("#tree17")?.remove();
      $("#work .send15")?.remove();
      try {
        const data=JSON.parse(input());
        const formatted=JSON.stringify(data,null,n);
        show(formatted);
        tree17(data);
        if(Array.isArray(data) && data.length && data.every(x=>x && typeof x==="object" && !Array.isArray(x)))
          send15($("#work"),"json-to-csv",()=>formatted);
      } catch (e) {
        const index=e.message.match(/position (\d+)/)?.[1];
        if(index==null)return show(e.message+" · Use double quotes and check trailing commas.");
        const lines=input().slice(0,Number(index)).split("\n");
        show("Check line "+lines.length+", column "+(lines.at(-1).length+1)+" · "+e.message);
      }
    }
    setup(area, { Format: () => format(2), Minify: () => format(0) });
    const review=document.createElement("details");
    review.className="review173";
    review.innerHTML='<summary>Compare JSON or check a schema</summary><textarea aria-label="Second JSON or schema"></textarea><button>Compare JSON</button><button>Check schema</button><p>Supported keywords include type, properties, required and items. Comparison shows up to 500 lines.</p><div class="diff9"></div>';
    $("#work").append(review);
    const other=review.querySelector("textarea"),diff=review.lastChild;
    other.remove();
    review.ontoggle=()=>{
      if(review.open)review.firstChild.after(other);
      else other.remove();
    };
    const [compare,check]=review.querySelectorAll("button");
    compare.onclick=guarded(()=>{
      diff.replaceChildren();
      const lines=s=>JSON.stringify(JSON.parse(s),null,2).split("\n");
      const a=lines(input()),b=lines(other.value);
      paintChanges172(diff,a,b);
      return a.join("\n")===b.join("\n")?"Identical":"Differences found · compared in key order";
    });
    check.onclick=guarded(()=>{
      diff.replaceChildren();
      return schema173(JSON.parse(input()),JSON.parse(other.value));
    });
    for(const box of [other,$("textarea")])box.addEventListener("input",()=>diff.replaceChildren());
    $("textarea").addEventListener("input",()=>{$("#work .send15")?.remove();$("#tree17")?.remove()});
  }
  function count() {
    setup(area);
    $("textarea").oninput = () =>
      show(
        (input().match(/\S+/gu) || []).length +
          " words · " +
          Array.from(input()).length +
          " characters",
      );
    $("textarea").oninput();
  }
  function cases() {
    setup(area, {
      UPPERCASE: () => show(input().toUpperCase()),
      lowercase: () => show(input().toLowerCase()),
      "Title Case": () =>
        show(
          input()
            .toLowerCase()
            .replace(/(^|\s)\p{L}/gu, (s) => s.toUpperCase()),
        ),
    });
  }
  function picker() {
    setup("<p>Enter one choice per line.</p>" + area, {
      Pick: () => {
        const list = input()
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean);
        show(list[Math.floor(Math.random() * list.length)] || "Enter a choice");
      },
    });
  }
  function uuid() {
    setup("", { Generate: () => show(crypto.randomUUID()) });
  }
  function password() {
    function generate() {
      const chars =
        "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?";
      const bytes = crypto.getRandomValues(
        new Uint8Array(Number($("#length").value)),
      );
      show(Array.from(bytes, (x) => chars[x % 64]).join(""));
    }
    setup(
      '<label>Length &nbsp;<select id="length"><option>16</option><option>24</option><option>32</option></select></label>',
      { Generate: generate },
    );
    generate();
  }
  function percentage() {
    setup(
      '<label><input type="number" id="pct" aria-label="Percentage" value="15"> % of </label><input type="number" aria-label="Amount" id="amount" value="200">',
      {
        Calculate: () => {
          const n =
            ($("#pct").valueAsNumber * $("#amount").valueAsNumber) / 100;
          show(Number.isFinite(n) ? Number(n.toPrecision(15)) : "Enter two valid numbers");
        },
      },
    );
    $("#work").insertAdjacentHTML("beforeend","<details><summary>How it works</summary>Divide the percentage by 100, then multiply by the amount. For example, 15 ÷ 100 × 200 = 30.</details>");
  }
  function base64() {
    setup(area, {
      Encode: () => {
        let binary = "";
        for (const b of new TextEncoder().encode(input()))
          binary += String.fromCharCode(b);
        show(btoa(binary));
      },
      Decode: () => {
        try {
          show(
            new TextDecoder("utf-8", { fatal: true }).decode(
              Uint8Array.from(atob(input()), (c) => c.charCodeAt(0)),
            ),
          );
        } catch {
          show("Invalid Base64 or UTF-8 text");
        }
      },
    });
  }
  function stopwatch() {
    let elapsed = 0,
      start,
      timer;
    const time = () =>
      ((elapsed + (timer ? performance.now() - start : 0)) / 1000).toFixed(2) +
      " s";
    const paint = () => show(time());
    cleanup = () => clearInterval(timer);
    setup("<ol></ol>", {
      "Start / Pause": () => {
        if (timer) {
          elapsed += performance.now() - start;
          cleanup();
          timer = null;
          paint();
        } else {
          start = performance.now();
          timer = setInterval(paint, 30);
        }
      },
      Lap: () =>
        $("ol").insertAdjacentHTML("beforeend", "<li>" + time() + "</li>"),
      Reset: () => {
        cleanup();
        timer = null;
        elapsed = 0;
        $("ol").replaceChildren();
        paint();
      },
    });
    paint();
  }
  function compress() {
    let original,
      revision = 0,
      url,
      active = true;
    cleanup = () => {
      active = false;
      if (original) URL.revokeObjectURL(original);
      if (url) URL.revokeObjectURL(url);
    };
    setup(
      '<input aria-label="Image" type="file" accept="image/png,image/jpeg,image/webp"><label>JPEG quality<input type="range" min="10" max="95" value="75"></label><label>Optional size target<input type="number" id="target173" min="1" max="51200" placeholder="Maximum KB"></label><select id="unit173" aria-label="File size unit"><option>KB</option><option>MB</option></select><a id="download" download="toolcut.jpg"></a><section id="compare7" hidden><div><img alt="Compressed JPEG"><img alt="Original image"></div><label>Original ↔ JPEG<input type="range" min="0" max="100" value="50"></label></section>',
      {
        "Compress to JPEG": async (e) => {
          const file = $("[type=file]").files[0];
          if (!file) return show("Choose an image first.");
          const target=+$("#target173").value*($("#unit173").value==="MB"?1048576:1024);
          if(target<0||target>52428800)return show("Use a target up to 50 MB.");
          const run = ++revision;
          const btn = e.currentTarget,
            link = $("#download"),
            quality = $("[type=range]").value / 100;
          btn.disabled = true;
          link.textContent = "";
          try {
            const img = await createImageBitmap(file);
            const c = document.createElement("canvas");
            c.width = img.width;
            c.height = img.height;
            const ctx = c.getContext("2d");
            ctx.fillStyle = "white";
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.drawImage(img, 0, 0);
            img.close();
            const encode=q=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(), "image/jpeg", q/100));
            let high=Math.round(quality*100),low=1,best=high,blob=await encode(high);
            if(target && blob.size>target){
              blob=null;
              while(active && run===revision && low<=high){
                const mid=Math.floor((low+high)/2),trial=await encode(mid);
                if(trial.size<=target){blob=trial;best=mid;low=mid+1}
                else high=mid-1;
              }
              if(!active||run!==revision)return;
              if(!blob)return show("Target too small at this resolution. Resize the image or increase the target.");
            }
            if (!active || run !== revision) return;
            if (url) URL.revokeObjectURL(url);
            link.href = url = URL.createObjectURL(blob);
            link.textContent = "Download JPEG";
            if (original) URL.revokeObjectURL(original);
            original = URL.createObjectURL(file);
            const compare = $("#compare7"),
              [after, before] = compare.querySelectorAll("img"),
              slider = compare.querySelector("input");
            after.src = url;
            before.src = original;
            slider.oninput = () =>
              (before.style.clipPath =
                "inset(0 " + (100 - slider.value) + "% 0 0)");
            slider.oninput();
            compare.hidden = false;
            show(
              Math.ceil(file.size / 1024) +
                " KB → " +
                Math.ceil(blob.size / 1024) +
                " KB · JPEG "+best+"%",
            );
          } catch {
            if (active)
              show("Unable to process this image. Try a smaller JPG or PNG.");
          } finally {
            btn.disabled = false;
          }
        },
      },
    );
    function invalidate() {
      revision++;
      $("#compare7").hidden = true;
      $("#download").removeAttribute("href");
      $("#download").textContent = "";
      show("");
    }
    const kb=Number(new URLSearchParams(location.search).get("kb"));
    if(kb>0&&kb<=51200)$("#target173").value=kb;
    $("#target173").oninput=$("#unit173").onchange=invalidate;
    let timer;
    const quality=$("#work input[type=range]"),button=$("#work .action");
    const label=document.createElement("span");
    quality.before(label);
    label.textContent=" · "+quality.value+"%";
    $("#work input[type=file]").onchange = ()=>{clearTimeout(timer);invalidate()};
    quality.oninput=()=>{
      label.textContent=" · "+quality.value+"%";
      clearTimeout(timer);
      invalidate();
      const current=revision;
      function refresh(){
        if(!active||revision!==current||!$("#work input[type=file]").files.length)return;
        if(button.disabled)timer=setTimeout(refresh,120);
        else button.click();
      }
      timer=setTimeout(refresh,260);
    };
  }
}

// Materialize one branch at a time. Copy paths as data, never executable code.
function tree17(value){
  const tree=document.createElement("details");
  tree.id="tree17";
  tree.innerHTML="<summary>Explore JSON · copy a path</summary>";
  const filter=document.createElement("input"),hits=document.createElement("div");
  filter.type="search";
  filter.placeholder="Search keys or paths";
  filter.setAttribute("aria-label",filter.placeholder);
  tree.append(filter,hits);
  filter.oninput=()=>{
    hits.replaceChildren();
    const query=filter.value.trim().toLowerCase();
    if(!query)return;
    let count=0,visited=0;
    const stack=[{data:value,path:"$"}];
    while(stack.length && count<50 && visited<10000){
      const {data,path}=stack.pop();
      if(!data||typeof data!=="object")continue;
      for(const key of Object.keys(data)){
        if(++visited>10000||count>=50)break;
        const full=path+(Array.isArray(data)?"["+key+"]":"["+JSON.stringify(key)+"]");
        if(full.toLowerCase().includes(query)){
          const copy=document.createElement("button");
          copy.textContent=full;
          copy.onclick=async()=>{try{await navigator.clipboard.writeText(full);toast("Path copied")}catch{toast("Select the path to copy")}};
          hits.append(copy);
          count++;
        }
        if(full.length<2048 && data[key] && typeof data[key]==="object")stack.push({data:data[key],path:full});
      }
    }
    hits.append(count+" matches · up to 50 results from 10,000 keys");
  };
  $("#work").append(tree);
  function branch(host,data,path){
    const object=data!==null && typeof data==="object";
    if(!object){host.append(JSON.stringify(data).slice(0,150));return}
    const keys=Object.keys(data);
    let index=0;
    const more=document.createElement("button");
    more.textContent="More keys";
    function page(){
      more.remove();
      const end=Math.min(index+50,keys.length);
      for(;index<end;index++){
        const key=keys[index],child=data[key],p=path+(Array.isArray(data)?"["+key+"]":"["+JSON.stringify(key)+"]");
        const row=document.createElement("div"),copy=document.createElement("button");
        copy.textContent="Copy path";copy.title=p;
        copy.onclick=async()=>{try{await navigator.clipboard.writeText(p);toast("Path copied")}catch{copy.textContent=p}};
        row.append(copy," ");
        if(child!==null&&typeof child==="object"){
          const fold=document.createElement("details"),title=document.createElement("summary");
          title.textContent=key;fold.append(title);row.append(fold);
          fold.ontoggle=()=>{if(fold.open&&fold.childElementCount===1)branch(fold,child,p)};
        }else row.append(key+" = "+JSON.stringify(child).slice(0,150));
        host.append(row);
      }
      if(index<keys.length)host.append(more);
    }
    more.onclick=page;
    if(keys.length)page();else host.append(JSON.stringify(data));
  }
  tree.ontoggle=()=>{if(tree.open&&!tree.dataset.ready){tree.dataset.ready="1";branch(tree,value,"$")}};
}

function schema173(value,schema){
  const errors=[],types=["string","number","integer","null","boolean","object","array"];
  let budget=50000;
  function visit(x,s,path,depth){
    if(depth>80||--budget<0)throw Error("Schema check limit reached.");
    if(typeof s==="boolean"){if(!s)errors.push(path+" is disallowed");return}
    if(!s||typeof s!=="object"||Array.isArray(s))throw Error("Expected a schema object.");
    for(const k of Object.keys(s)){
      if(!["type","properties","items","required","description","title","$schema"].includes(k))
        throw Error("Unsupported schema keyword · "+k);
    }
    const actual=x===null?"null":Array.isArray(x)?"array":typeof x;
    if(Object.hasOwn(s,"type")){
      if(!types.includes(s.type))throw Error("Use a single supported type.");
      if(actual!==s.type&&!(s.type==="integer"&&Number.isInteger(x)))errors.push(path+" expected "+s.type);
    }
    if(actual==="object"){
      if("required" in s){
        if(!Array.isArray(s.required)||s.required.some(k=>typeof k!=="string"))throw Error("required must be an array of names.");
        for(const k of s.required){
          if(--budget<0)throw Error("Schema check limit reached.");
          if(!Object.hasOwn(x,k))errors.push(path+" missing "+k);
        }
      }
      if("properties" in s){
        if(!s.properties||typeof s.properties!=="object"||Array.isArray(s.properties))throw Error("Use an object for properties.");
        for(const k of Object.keys(x))if(Object.hasOwn(s.properties,k))visit(x[k],s.properties[k],path+"."+k,depth+1);
      }
    }
    if(actual==="array"&&"items" in s)x.forEach((v,i)=>visit(v,s.items,path+"["+i+"]",depth+1));
  }
  visit(value,schema,"$",0);
  return errors.length?errors.length+" issues · first 50\n"+errors.slice(0,50).join("\n"):"Passed supported schema checks";
}
