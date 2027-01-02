const walkthroughs=[
  ["json-formatter","Paste an array such as [{\"id\":1}], choose Format and open Explore JSON to search keys and copy a path.","Use double quotes and remove trailing commas."],
  ["apex-studio","Open Compare Apex versions and paste a second class. Choose Compare versions to highlight the changed span on each line.","Align the two versions first. Inserted lines can shift subsequent comparisons."],
  ["qr-generator","Enter a link, choose contrasting colors and select SVG for scalable artwork. Choose Create QR.","Choose PNG if you include a logo."],
  ["merge-pdf","Select two PDFs. Use Move up to set page order, then Create PDF.","Check that both files are readable and unlocked."],
  ["image-resizer","Choose a PNG, set width and height, then preview the result.","Use PNG for transparent backgrounds. JPEG removes transparency."],
  ["debug-log-analyzer","Paste a Salesforce log and choose Generate. Check the timeline and repeated queries.","Include SOQL_EXECUTE_BEGIN events. Bind values can differ even for identical query text."],
  ["percentage-calculator","Enter 15 and 200. Calculate returns 30.","Use numbers without a percent sign."],
  ["video-trimmer","Choose a video and set the beginning and end within its duration.","Try another browser if the recording codec is unavailable."],
  ["snake","Choose a difficulty, start and swipe or use arrows to steer.","Press Escape to resume after switching tabs."]
];
function el(tag,text){
  const n=document.createElement(tag);
  n.textContent=text;
  return n;
}
export function mount(root){
  const [version,,,date,build]=releases17[0];
  root.innerHTML='<a href="#home">← Home</a><h1 id="guideTitle">Guide & updates</h1><p class="build171"></p><input type="search" aria-label="Search guide and releases" placeholder="Search tools, versions or changes…"><p role="status"></p>';
  root.querySelector(".build171").textContent="Current version "+version+"  ·  Build "+build+"  ·  "+date;
  const sections=[];
  function group(title){
    const section=document.createElement("section");
    section.append(el("h2",title));
    sections.push(section);root.append(section);
    return section;
  }
  const current=group("What’s new"),past=group("Version history");
  for(const [i,[v,title,notes,when,num]] of releases17.entries()){
    const row=document.createElement("details");
    row.open=i===0;
    row.append(el("summary","v"+v+" · "+title));
    if(when)row.append(el("small",when+" · Build "+num));
    for(const note of notes){
      const line=document.createElement("p"),match=note.match(/^(New|Improved|Fixed) · (.*)$/);
      if(match){
        const badge=el("b",match[1]);badge.className=match[1];
        line.append(badge," ",match[2]);
      }else line.textContent=note;
      row.append(line);
    }
    const changed=releases17[i][5]||[];
    if(changed.length){
      const list=el("div","");list.className="changed18";
      for(const id of changed){
        const item=itemById.get(id);
        if(item){const a=el("a",item[0]);a.href=hrefFor(item);list.append(a)}
      }
      row.append(list);
    }
    (i?past:current).append(row);
  }
  const compare=el("section",""),from=el("select",""),to=el("select",""),result=el("div","");
  compare.className="compare173";
  for(const [i,select] of [from,to].entries()){
    select.setAttribute("aria-label",i?"Through version":"Since version");
    for(const [v] of releases17)select.add(new Option("v"+v,v));
    select.selectedIndex=i?0:1;
  }
  const run=el("button","Compare releases");
  run.onclick=()=>{
    result.replaceChildren();
    const a=from.selectedIndex,b=to.selectedIndex;
    if(a<=b){result.textContent="Choose an earlier starting version.";return}
    for(const [v,title,notes,,,ids=[]] of releases17.slice(b,a)){
      result.append(el("h3","v"+v+" · "+title));
      for(const note of notes)result.append(el("p",note));
      for(const id of ids){
        const item=itemById.get(id);
        if(!item)continue;
        const link=el("a",item[0]);link.href=hrefFor(item);result.append(link," ");
      }
    }
  };
  compare.append(el("h2","Changes between versions"),from,to,run,result);
  root.append(compare);
  const info=el("section","");
  info.className="releaseInfo18";
  const report=el("a","View release checks on GitHub →");
  report.href="https://github.com/abinashNGR/toolcut/actions";
  const tour=el("a","Take the interactive tour →");tour.href="#tour";
  info.append(el("h2","Release quality"),el("p","Checks cover all catalog routes, browser interactions, media, documents, offline access and a mobile homepage audit."),report,
    el("h2","Known limits"),el("p","Desktop snapshots restore positions, not file contents. OCR uses English recognition and requires additional libraries. Currency conversions use your rate. Private data disappears when this page reloads."),
    el("h2","Roadmap"),el("p","Next priorities include faster startup, broader translations and more workflow steps."),tour);
  root.append(info);
  const toolsSection=group("Tool walkthroughs");
  for(const [id,how,tip] of walkthroughs){
    const item=itemById.get(id);
    if(!item)continue;
    const d=document.createElement("details"),link=el("a","Open "+item[0]+" →");
    link.href=hrefFor(item);
    d.append(el("summary",item[0]),el("p",how),el("p","Troubleshooting · "+tip),link);
    toolsSection.append(d);
  }
  root.querySelector("input").oninput=e=>{
    const q=e.target.value.toLowerCase().trim();
    info.hidden=compare.hidden=!!q;
    let count=0;
    for(const section of sections){
      const start=count;
      for(const d of section.querySelectorAll("details")){
        d.hidden=!d.textContent.toLowerCase().includes(q);
        d.open=q?!d.hidden:section===current;
        if(!d.hidden)count++;
      }
      section.hidden=start===count;
    }
    root.querySelector("[role=status]").textContent=!q?"":count?count+" results":"No results. Try a tool name or version number.";
  };
}
