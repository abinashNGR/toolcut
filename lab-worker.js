onmessage = async ({ data: [mode, s, t] }) => {
  try {
    if (mode === "Regex") {
      const re = new RegExp(s, "gu"),
        out = [];
      for (const m of t.matchAll(re)) {
        out.push(m.index + " · " + m[0]);
        if (out.length >= 200) break;
      }
      const help = {
        "\\d": "digit",
        "\\w": "word character",
        "\\s": "whitespace",
        "+": "one or more",
        "*": "zero or more",
        "^": "start",
        $: "end",
      };
      postMessage(
        (out.join("\n") || "No matches") +
          "\n\nToken guide\n" +
          Object.entries(help)
            .filter(([k]) => s.includes(k))
            .map((x) => x.join(" · "))
            .join("\n"),
      );
      return;
    }
    const base = "https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/";
    importScripts(base + "sql-wasm.js");
    const SQL = await initSqlJs({ locateFile: (f) => base + f }),
      db = new SQL.Database();
    const rows = [];
    for (const stmt of db.iterateStatements(s)) {
      let n = 0;
      while (stmt.step()) {
        if (!n++) rows.push(stmt.getColumnNames().join(" | "));
        rows.push(stmt.get().join(" | "));
        if (n === 500) {
          rows.push("Showing 500 rows");
          break;
        }
      }
    }
    db.close();
    postMessage(rows.join("\n") || "Executed successfully");
  } catch (e) {
    postMessage(e.message);
  }
};
