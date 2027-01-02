function clearProject6(id, drafts = false, onlyDrafts = false) {
  const suffix = "@" + id;
  const keys = onlyDrafts ? [] : ["lastBench", "benchHistory","layout171"];
  if (drafts) keys.push(...tools.map((t) => "draft-" + slug(t)));
  for (const key of keys) {
    pendingData.delete(key + suffix);
    try {
      if(!private16)localStorage.removeItem(key + suffix);
    } catch {}
  }
}

function workbench(){
  const status=document.createElement("p");
  status.className="loading";
  status.setAttribute("role","status");
  status.textContent="Opening Workspace…";
  main.append(status);
  const style=document.createElement("link");
  style.rel="stylesheet";
  style.href="workbench.css";
  const ready=new Promise((resolve,reject)=>{
    style.onload=resolve;
    style.onerror=reject;
    document.head.append(style);
  });
  cleanup=()=>style.remove();
  Promise.all([import("./workbench.js"),ready]).then(([module])=>{
    if(!status.isConnected)return;
    status.remove();
    module.workbench();
    const close=cleanup;
    cleanup=()=>{style.remove();close()};
  },()=>{
    style.remove();
    status.textContent="Workspace unavailable. ";
    const retry=document.createElement("button");
    retry.textContent="Try again";
    retry.onclick=render;
    status.append(retry);
  });
}
