export function register(add) {
  const source = (type) =>
    '<input aria-label="Media file" type="file" accept="' + type + '/*">';
  const clip =
    numeric("Start seconds", "startSec", 0) +
    numeric("Length seconds", "lengthSec", 3);
  const segment = (duration) => {
    const start = +val("startSec"),
      length = +val("lengthSec");
    checkInput(
      start >= 0 && start < duration && length > 0,
      "Check the start and length.",
    );
    return [start, Math.min(duration, start + length)];
  };
  const pick = () => {
    const f = $("#work input[type=file]").files[0];
    checkInput(f && f.size <= 100000000, "Choose a file up to 100 MB.");
    return f;
  };
  for (const [name, description] of [
    ["Audio Cutter", "Save an excerpt as a WAV file."],
    ["WAV Converter", "Decode browser-supported audio into PCM WAV."],
    ["Audio Normalizer", "Scale the peak to 95 percent."],
    ["Reverse Audio", "Reverse each channel and export WAV."],
    ["Mono Mixer", "Mix the channels into one mono WAV file."],
  ]) {
    add("Media", name, description, () => {
      let cached,selected;
      function decode(file){
        if(selected===file && cached)return cached;
        selected=file;
        cached=(async()=>{
          checkInput(file.size<=25000000,"Use audio under 25 MB.");
          const context=new AudioContext();
          try{return await context.decodeAudioData(await file.arrayBuffer())}
          finally{await context.close()}
        })();
        return cached;
      }
      fileTask(
        source("audio") + (name === "Audio Cutter" ? clip+
          numeric("Volume (%)","gain10",100)+
          '<canvas id="wave10" aria-label="Audio waveform" width="840" height="132" hidden></canvas><small>Drag on the waveform or edit the times to select a range.</small>' : ""),
        "Convert",
        async () => {
          const file = pick();
          checkInput(file.size <= 25000000, "Use audio under 25 MB.");
          const data=await decode(file);
          if(file!==selected || !document.querySelector("#work"))return;
          const [a, b] =
              name === "Audio Cutter"
                ? segment(data.duration)
                : [0, data.duration],
            rate = data.sampleRate,
            start = Math.floor(a * rate),
            count = Math.min(data.length, Math.round(b * rate)) - start,
            channels =
              name === "Mono Mixer" ? 1 : Math.min(2, data.numberOfChannels);
          checkInput(
            count > 0 && count * channels < 30000000,
            "Choose a shorter clip.",
          );
          const size = count * channels * 2,
            buffer = new ArrayBuffer(44 + size),
            out = new DataView(buffer);
          function ascii(i, s) {
            for (const c of s) out.setUint8(i++, c.charCodeAt(0));
          }
          ascii(0, "RIFF");
          ascii(8, "WAVEfmt ");
          ascii(36, "data");
          for (const [i, v] of [
            [4, size + 36],
            [16, 16],
            [24, rate],
            [28, rate * channels * 2],
            [40, size],
          ])
            out.setUint32(i, v, true);
          for (const [i, v] of [
            [20, 1],
            [22, channels],
            [32, channels * 2],
            [34, 16],
          ])
            out.setUint16(i, v, true);
          const arrays = Array.from({ length: data.numberOfChannels }, (_, i) =>
            data.getChannelData(i),
          );
          let gain = name==="Audio Cutter"?integer("gain10",0,200)/100:1;
          if (name === "Audio Normalizer") {
            let peak = 0;
            for (const arr of arrays)
              for (const v of arr) peak = Math.max(peak, Math.abs(v));
            if (peak) gain = 0.95 / peak;
          }
          for (let i = 0; i < count; i++)
            for (let j = 0; j < channels; j++) {
              const n = start + (name === "Reverse Audio" ? count - i - 1 : i),
                x =
                  name === "Mono Mixer"
                    ? arrays.reduce((sum, arr) => sum + arr[n], 0) /
                      arrays.length
                    : arrays[j][n];
              out.setInt16(
                44 + 2 * (i * channels + j),
                Math.round(Math.max(-1, Math.min(1, x * gain)) * 32767),
                true,
              );
            }
          return [new Blob([buffer], { type: "audio/wav" }), "sound.wav"];
        },
      );
      if(name!=="Audio Cutter")return;
      const wave=$("#wave10"), g=wave.getContext("2d");
      let peaks=[],duration=0,anchor;
      function draw(){
        if(!duration)return;
        g.fillStyle="#191934";
        g.fillRect(0,0,wave.width,wave.height);
        const a=+val("startSec")/duration*wave.width, width=+val("lengthSec")/duration*wave.width;
        g.fillStyle="#5145aa";
        g.fillRect(a,0,width,wave.height);
        g.fillStyle="#77f0d9";
        peaks.forEach((n,i)=>g.fillRect(i,66-n,1,Math.max(1,2*n)));
      }
      $("#work input[type=file]").addEventListener("change",async ev=>{
        const f=ev.target.files[0];
        duration=0;
        wave.hidden=true;
        if(!f){cached=selected=null;return}
        try{
          const data=await decode(f);
          if(!wave.isConnected || f!==selected)return;
          const samples=data.getChannelData(0);
          duration=data.duration;
          peaks=Array.from({length:wave.width},(_,x)=>{
            let peak=0;
            const end=(x+1)*samples.length/wave.width;
            for(let j=Math.floor(x*samples.length/wave.width);j<end;j++)
              peak=Math.max(peak,Math.abs(samples[j]));
            return Math.min(64,peak*64);
          });
          wave.hidden=false;
          draw();
        }catch(err){if(wave.isConnected && f===selected)show(err.message)}
      });
      const at=e=>Math.min(1,Math.max(0,e.offsetX/wave.clientWidth))*duration;
      wave.onpointerdown=e=>{wave.setPointerCapture(e.pointerId);anchor=at(e)};
      wave.onpointermove=e=>{
        if(!wave.hasPointerCapture(e.pointerId))return;
        const t=at(e);
        $("#startSec").value=Math.min(anchor,t).toFixed(4);
        $("#lengthSec").value=Math.abs(t-anchor).toFixed(4);
        $("#lengthSec").dispatchEvent(new Event("input",{bubbles:true}));
      };
      $("#work").addEventListener("input",draw);
    });
  }
  for (const [name, desc] of [
    ["Video Frame", "Save a frame at the chosen time."],
    ["Video to GIF", "Create up to 8 seconds of silent animation at 8 fps."],
    ["Video Trimmer", "Re-record a clip in real time to WebM."],
    [
      "Video Compressor",
      "Re-encode up to five minutes in real time at a target bitrate. Output may be larger.",
    ],
  ]) {
    add("Media", name, desc, () => {
      let video, stream, rec, src;
      const release = () => {
        if (rec?.state === "recording") rec.stop();
        stream?.getTracks().forEach((t) => t.stop());
        video?.pause();
        if (src) URL.revokeObjectURL(src);
      };
      fileTask(
        source("video") +
          (name === "Video Compressor"
            ? numeric("Target kbps", "rate", 650)
            : name === "Video Frame"
              ? numeric("Time seconds", "startSec", 0)
              : clip),
        "Create",
        async ({signal,progress}) => {
          const f = pick(),
            v = (video = document.createElement("video"));
          const ready = (event) =>
            new Promise((resolve, reject) => {
              signal.throwIfAborted();
              const abort=()=>reject(signal.reason);
              signal.addEventListener("abort",abort,{once:true});
              v["on" + event] = ()=>{signal.removeEventListener("abort",abort);resolve()};
              v.onerror = () => reject(Error("Unsupported video format."));
            });
          v.playsInline = true;
          v.preload = "auto";
          try {
            const loaded = ready("loadeddata");
            v.src = src = URL.createObjectURL(f);
            await loaded;
            if (!Number.isFinite(v.duration)) {
              const seek = ready("seeked");
              v.currentTime = 1e8;
              await seek;
            }
            const [a, b] =
              name === "Video Compressor"
                ? [0, v.duration]
                : name === "Video Frame"
                  ? [+val("startSec"), v.duration]
                  : segment(v.duration);
            checkInput(
              a >= 0 && a < v.duration,
              "Choose a time inside this video.",
            );
            async function seek(t) {
              if (t !== v.currentTime) {
                const done = ready("seeked");
                v.currentTime = t;
                await done;
              }
            }
            await seek(a);
            const w = v.videoWidth,
              h = v.videoHeight;
            if (name === "Video Frame") {
              const c = resize(v, w, h, 0, 0, w, h);
              return [await canvasBlob(c), "frame.png", c];
            }
            if (name === "Video to GIF") {
              checkInput(b - a <= 8, "Limit the GIF to eight seconds.");
              const { GIFEncoder, quantize, applyPalette } = await import(
                cdn + "gifenc@1.0.3/dist/gifenc.esm.js"
              );
              const gif = GIFEncoder(),
                scale = Math.min(1, 400 / Math.max(w, h));
              for (let t = a; t < b; t += 0.125) {
                signal.throwIfAborted();
                progress(Math.round((t-a)*8),Math.ceil((b-a)*8),"frames");
                await seek(t);
                const c = resize(
                    v,
                    Math.max(1, Math.round(w * scale)),
                    Math.max(1, Math.round(h * scale)),
                    0,
                    0,
                    w,
                    h,
                  ),
                  rgba = c
                    .getContext("2d")
                    .getImageData(0, 0, c.width, c.height).data,
                  palette = quantize(rgba, 256);
                gif.writeFrame(applyPalette(rgba, palette), c.width, c.height, {
                  palette,
                  delay: 125,
                });
              }
              gif.finish();
              return [
                new Blob([gif.bytes()], { type: "image/gif" }),
                "clip.gif",
              ];
            }
            checkInput(
              v.captureStream &&
                window.MediaRecorder &&
                MediaRecorder.isTypeSupported("video/webm"),
              "WebM capture requires a compatible browser such as Chrome.",
            );
            checkInput(b - a <= 300, "Use up to five minutes.");
            const chunks = [];
            stream = v.captureStream();
            rec = new MediaRecorder(stream, {
              mimeType: "video/webm",
              videoBitsPerSecond:
                name === "Video Compressor"
                  ? integer("rate", 100, 8000) * 1000
                  : 4000000,
            });
            const done = new Promise((resolve, reject) => {
              rec.ondataavailable = (e) => chunks.push(e.data);
              rec.onstop = resolve;
              rec.onerror = () => reject(Error("Encoding failed."));
            });
            await v.play();
            signal.throwIfAborted();
            rec.start();
            const stop = () => {
              if (rec.state === "recording") rec.stop();
            };
            signal.addEventListener("abort",stop,{once:true});
            v.ontimeupdate = () => {
              if(!signal.aborted)progress(Math.floor(v.currentTime-a),Math.ceil(b-a),"seconds");
              if (v.currentTime >= b) stop();
            };
            v.onended = stop;
            await done;
            return [new Blob(chunks, { type: rec.mimeType }), "clip.webm"];
          } finally {
            release();
          }
        },
      );
      const old = cleanup;
      cleanup = () => {
        old();
        release();
      };
    });
  }
  for (const [name, voice] of [
    ["Voice Recorder", true],
    ["Screen Recorder", false],
  ]) {
    add(
      "Media",
      name,
      "Start with permission. Stop to download the recording. Tracks stay local.",
      () => {
        let rec,
          stream,
          active = true,
          url,
          busy = false;
        function release() {
          stream?.getTracks().forEach((t) => t.stop());
        }
        function stop() {
          if (rec?.state === "recording") rec.stop();
          release();
        }
        setup('<div id="recording"></div>', {
          Start: async () => {
            if (busy) return;
            busy = true;
            try {
              stream = voice
                ? await navigator.mediaDevices.getUserMedia({ audio: true })
                : await navigator.mediaDevices.getDisplayMedia({
                    video: true,
                    audio: true,
                  });
              if (!active) return release();
              const chunks = [];
              rec = new MediaRecorder(stream);
              rec.ondataavailable = (e) => chunks.push(e.data);
              rec.onstop = () => {
                release();
                busy = false;
                if (!active) return;
                const a = document.createElement("a");
                a.download =
                  "recording." +
                  (rec.mimeType.includes("mp4") ? "mp4" : "webm");
                a.textContent = "Download recording";
                if (url) URL.revokeObjectURL(url);
                a.href = url = URL.createObjectURL(
                  new Blob(chunks, { type: rec.mimeType }),
                );
                $("#recording").replaceChildren(a);
                show("Recording stopped");
              };
              stream.getTracks()[0].onended = stop;
              rec.start(1000);
              show("Recording…");
            } catch {
              busy = false;
              release();
              if (active) show("Capture unavailable or permission denied.");
            }
          },
          Stop: stop,
        });
        cleanup = () => {
          active = false;
          stop();
          if (url) URL.revokeObjectURL(url);
        };
      },
    );
  }
}
