onmessage = async ({ data: [mode, s, t] }) => {
  try {
    if (mode === "Regex") {
      const re = new RegExp(s, "gu"),
        out = [];
      for (const m of t.matchAll(re)) {
        out.push(m.index + " · " + m[0].slice(0,1000));
        m.slice(1,21).forEach((v,i) => out.push("  Group " + (i+1) + " = " + (v?.slice(0,200) ?? "unmatched")));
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
    let table = [];
    for (const stmt of db.iterateStatements(s)) {
      let n = 0;
      while (stmt.step()) {
        if (!n++) {
          table = [stmt.getColumnNames()];
          rows.push(table[0].join(" | "));
        }
        const row = stmt.get();
        table.push(row);
        rows.push(row.join(" | "));
        if (n === 500) {
          rows.push("Showing 500 rows");
          break;
        }
      }
    }
    db.close();
    postMessage({table, text: rows.join("\n") || "Executed successfully"});
  } catch (e) {
    postMessage(e.message);
  }
};
