export function register(add,games){
const tools = [
  ["JSON Formatter", "Format and validate JSON", "json", "#8251ee", jsonTool],
  ["Image Compressor", "Reduce image file size", "image", "#219e77", compress],
  ["Word Counter", "Count words and characters", "text", "#3881f2", count],
  ["Password Generator", "Create strong passwords", "key", "#ee8734", password],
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
const categoryByName={
"JSON Formatter":"Developer","Image Compressor":"Images","Word Counter":"Text","Password Generator":"Utilities","Percentage Calculator":"Calculators","Base64 Converter":"Developer","Stopwatch":"Productivity","Case Converter":"Text","Random Picker":"Utilities","UUID Generator":"Developer"};
for(const [name,desc,id,color,run] of tools)add(categoryByName[name],name,desc,run,id,color);
function jsonTool() {
  function format(n) {
    try {
      show(JSON.stringify(JSON.parse(input()), null, n));
    } catch (e) {
      show(e.message);
    }
  }
  setup(area, { Format: () => format(2), Minify: () => format(0) });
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
        const n = ($("#pct").valueAsNumber * $("#amount").valueAsNumber) / 100;
        show(Number.isFinite(n) ? n : "Enter two valid numbers");
      },
    },
  );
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
  let url,
    active = true;
  cleanup = () => {
    active = false;
    if (url) URL.revokeObjectURL(url);
  };
  setup(
    '<input aria-label="Image" type="file" accept="image/png,image/jpeg,image/webp"><label>JPEG quality<input type="range" min="10" max="95" value="75"></label><a id="download" download="toolcut.jpg"></a>',
    {
      "Compress to JPEG": async (e) => {
        const file = $("[type=file]").files[0];
        if (!file) return show("Choose an image first.");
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
          const blob = await new Promise((resolve) =>
            c.toBlob(resolve, "image/jpeg", quality),
          );
          if (!active) return;
          if (url) URL.revokeObjectURL(url);
          link.href = url = URL.createObjectURL(blob);
          link.textContent = "Download JPEG";
          show(
            Math.ceil(file.size / 1024) +
              " KB → " +
              Math.ceil(blob.size / 1024) +
              " KB",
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
}


}
