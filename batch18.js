export async function jpeg(canvas,high,limit){
  let lo=1,best=null;
  while(lo<=high){
    const q=Math.floor((lo+high)/2);
    const blob=await new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(Error("JPEG export failed")),"image/jpeg",q/100));
    if(blob.size<=limit){best=blob;lo=q+1}else high=q-1;
  }
  if(!best)throw Error("An image cannot fit at this resolution. Resize it or increase the target.");
  return best;
}
export async function batch(files,limit,card){
  if(!files.length||files.length>20||files.reduce((n,f)=>n+f.size,0)>100000000)throw Error("Choose 1–20 images under 100 MB together.");
  const Zip=await library("JSZip","zip"),zip=new Zip();
  for(const [i,f] of files.entries()){
    if(!card.isConnected)return;
    card.lastChild.textContent="Processing "+(i+1)+" / "+files.length;
    const bitmap=await createImageBitmap(f);
    try{
      if(bitmap.width*bitmap.height>25000000)throw Error("Use images under 25 megapixels.");
      const c=document.createElement("canvas");c.width=bitmap.width;c.height=bitmap.height;
      const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0);
      zip.file("image-"+(i+1)+".jpg",await jpeg(c,95,limit));
      c.width=c.height=0;
    }finally{bitmap.close()}
  }
  const blob=await zip.generateAsync({type:"blob"});
  if(card.isConnected)downloadBlob(blob,"compressed-images.zip");
}
