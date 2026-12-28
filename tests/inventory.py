"""List exact route references separately from parameterized browser checks."""
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
catalog = json.JSONDecoder().raw_decode((root / "catalog.js").read_text().split(" = ",1)[1])[0]
scripts = {p.name:p.read_text() for p in sorted((root/"tests").glob("*.py"))}
lines = [
    "# ToolCut 11 coverage inventory",
    "",
    "Every route gets page initialization, canonical URL, mobile width, visible control label and page error checks. Games also get pause and resume checks. Seeded numeric calculators in daily, extras and desk are checked for numeric results and missing inputs.",
    "",
    "The last column lists literal route references in the Python tests. Group tests can exercise tools without naming them individually. A reference alone does not establish correctness for every input. Review the linked implementation and assertions for the actual scope.",
    "",
    "Two description pairs match. The voice and screen recorders capture different sources. Design Canvas and Layered Image Editor share rendering code but support different starting workflows. All four URLs are retained.",
    "",
    "Regenerate with `python tests/inventory.py` after catalog or test changes.",
    "",
    "| Route | Category | Module | Direct references |",
    "|---|---|---|---|"
]
seen=set()
for row in sorted(catalog,key=lambda x:(x[5],x[0])):
    name,group,module = row[0],row[5],row[6]
    key=name.lower().replace(" ","-")
    folder="games" if group=="Games" else "tools"
    path=folder+"/"+key+"/"
    assert path not in seen and (root/path/"index.html").is_file(),path
    seen.add(path)
    refs=[f"[{p}](tests/{p})" for p,s in scripts.items() if re.search(r"(?<![a-z0-9-])"+re.escape(key)+r"(?![a-z0-9-])",s)]
    lines.append(f"| [{name}]({path}) | {group} | [{module}]({module}.js) | {', '.join(refs) or 'Group checks only'} |")
(root/"COVERAGE.md").write_text("\n".join(lines)+"\n")
print(len(seen),"routes,",sum("Group checks only" in r for r in lines),"group checks only")
