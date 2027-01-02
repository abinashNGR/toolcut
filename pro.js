export function register(add) {
  const sf = (name, desc, sample, fn, extra = "") =>
    add("Salesforce", name, desc, () => {
      setup(extra + area, {
        Run: guarded(() => {
          checkInput(input().trim(), "Enter your input.");
          const source=input().trim();
          if(name==="Governor Limit Chart"){
            const chart=$("#limits9");
            chart.replaceChildren();
            for(const [,key,v,max] of source.matchAll(/([^:\n]+):\s*(\d+)\s+out of\s+([1-9]\d*)/gi)){
              const row=document.createElement("label"), meter=document.createElement("meter");
              meter.max=+max;
              meter.value=+v;
              meter.low=.7*max;
              meter.high=.9*max;
              meter.optimum=0;
              row.append(key.trim()+" · "+(+v>=+max?"Limit reached":(max-v)+" remaining"),meter);
              chart.append(row);
              if(chart.childElementCount>=100)break;
            }
          }
          return fn(source);
        }),
      });
      $("textarea").value = sample;
      if(name==="SOQL to Apex"){
        const literal=document.createElement("button");
        literal.textContent="Create Apex string";
        literal.onclick=guarded(()=>{
          const query=input().trim();
          checkInput(/^select\s/i.test(query),"Enter a SELECT query.");
          return "String query = '"+query.replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/\r?\n/g,"\\n").replace(/\r/g,"\\r").replace(/\t/g,"\\t")+"';";
        });
        $("#work .row").append(literal);
      }
      if(name==="Governor Limit Chart") $("#work").insertAdjacentHTML("beforeend",'<div id="limits9"></div>');
    });
  const api = (s) => {
    checkInput(/^[a-zA-Z]\w*$/.test(s), "Check the API name.");
    return s;
  };
  const object = field("Object API name", "sobject", "Account");
  const query = "SELECT Id, Name FROM Account LIMIT 10";
  sf(
    "SOQL to Apex",
    "Wrap a static record query in a typed Apex list.",
    query,
    (s) => {
      const m = s.match(/^select\s+[\w\s.,]+?\s+from\s+(\w+)\b/i);
      checkInput(
        m && !/[\[\];]/.test(s),
        "Use a simple SELECT query without brackets or semicolon.",
      );
      return "List<" + api(m[1]) + "> records = [\n    " + s + "\n];";
    },
  );
  sf(
    "Anonymous Apex Builder",
    "Call a static method with optional typed Apex arguments.",
    "LoanService.recalculate",
    (s) => {
      const parts = s.split(".").map(api);
      checkInput(parts.length === 2, "Use Class.method");
      return (
        "Savepoint beforeRun = Database.setSavepoint();\ntry {\n    " +
        parts.join(".") +
        "(" +
        val("args") +
        ");\n} finally {\n    Database.rollback(beforeRun);\n}\n// Review side effects before running in a sandbox."
      );
    },
    field("Apex arguments", "args", "new List<Id>()"),
  );
  const logs =
    "10:00:00.001 (1000000)|METHOD_ENTRY|[1]|abc|Demo.run()\n10:00:00.005 (5000000)|METHOD_EXIT|[1]|abc|Demo.run()";
  sf(
    "Log Timeline",
    "Pair method, query and DML events using nanosecond timestamps.",
    logs,
    (s) => {
      const stacks = {},
        rows = [];
      for (const line of s.split("\n")) {
        const m = line.match(
          /\((\d+)\)\|(METHOD|SOQL_EXECUTE|DML|CODE_UNIT)_(ENTRY|EXIT|BEGIN|END|STARTED|FINISHED)\|(.*)/,
        );
        if (!m) continue;
        const [, time, key, event, label] = m,
          stack = (stacks[key] ??= []);
        if (["ENTRY", "BEGIN", "STARTED"].includes(event)) {
          const row = { key, label, time: +time };
          rows.push(row);
          stack.push(row);
        } else if (stack.length) {
          const row = stack.pop();
          row.duration = time - row.time;
        }
      }
      return (
        rows
          .map(
            (r) =>
              ((r.time - rows[0].time) / 1e6).toFixed(2) +
              " ms · " +
              r.key +
              " · " +
              (r.duration == null ? "open" : r.duration / 1e6 + " ms") +
              " · " +
              r.label,
          )
          .join("\n") || "No matching events."
      );
    },
  );
  sf(
    "Object ID Lookup",
    "Classify common record IDs and supply your own prefix mappings.",
    "001A000010khO8J\n003A000010khO8J",
    (s) => {
      const map = new Map(
        Object.entries({
          "001": "Account",
          "003": "Contact",
          "005": "User",
          "006": "Opportunity",
          "00Q": "Lead",
          500: "Case",
          "00T": "Task",
          "01t": "Product2",
          "00D": "Organization",
          "00G": "Group",
          701: "Campaign",
          "012": "RecordType",
          800: "Contract",
        }),
      );
      for (const pair of val("pairs").split(",")) {
        const [k, v] = pair.trim().split("=");
        if (k.length === 3 && v) map.set(k, v);
      }
      return s
        .split(/\s+/)
        .map(
          (id) =>
            id +
            " → " +
            (/^[a-zA-Z0-9]{15}([a-zA-Z0-9]{3})?$/.test(id)
              ? map.get(id.slice(0, 3)) || "Unknown prefix"
              : "Invalid ID"),
        )
        .join("\n");
    },
    field("Custom prefixes, comma separated", "pairs", "a01=Loan__c"),
  );
  sf(
    "Apex Test Class Builder",
    "Generate a test for a static method using a sample call and expected result.",
    "Calculator.add(2, 3)",
    (s) => {
      const m = s.match(/^(\w+)\.(\w+)\([^;{}]*\)$/);
      checkInput(m, "Enter a static method call.");
      return (
        "@IsTest\nprivate class " +
        api(m[1]) +
        "Test {\n    @IsTest static void test" +
        api(m[2]) +
        "() {\n        Test.startTest();\n        Object actual = " +
        s +
        ";\n        Test.stopTest();\n        System.assertEquals(" +
        val("expected") +
        ", actual);\n    }\n}"
      );
    },
    field("Expected Apex expression", "expected", "5"),
  );
  sf(
    "Trigger Framework",
    "Create a bulk trigger and handler for inserts and updates.",
    "Account",
    (s) => {
      const n = api(s),
        h = n.replace(/__c$/, "").replace(/_/g, "") + "Handler";
      return (
        "trigger " +
        h +
        "Trigger on " +
        n +
        " (before insert, before update) {\n    " +
        h +
        ".beforeSave(Trigger.new, Trigger.oldMap);\n}\n\npublic with sharing class " +
        h +
        " {\n    public static void beforeSave(List<" +
        n +
        "> rows, Map<Id, " +
        n +
        "> prior) {\n        for (" +
        n +
        " record : rows) {\n            // Apply field changes here. Query related data before the loop.\n        }\n    }\n}"
      );
    },
  );
  sf(
    "LWC Record Form",
    "Build configurable Lightning record form markup and JavaScript.",
    "Name, Industry, Phone",
    (s) => {
      const fields = s.split(",").map((x) => api(x.trim()));
      return (
        '<template>\n  <lightning-record-form object-api-name="' +
        api(val("sobject")) +
        '" record-id={recordId} fields={fields} mode="' +
        val("mode") +
        '"></lightning-record-form>\n</template>\n\nimport { LightningElement, api } from "lwc";\nexport default class RecordPanel extends LightningElement {\n    @api recordId;\n    fields = ' +
        JSON.stringify(fields) +
        ";\n}"
      );
    },
    object + choice("Mode", "mode", ["view", "edit", "readonly"]),
  );
  sf(
    "Deployment Manifest",
    "Build package.xml from Salesforce DX paths for classes, fields, components and more.",
    "classes/Loan.cls\nobjects/Account/fields/Score__c.field-meta.xml\nlwc/loanPanel/loanPanel.js",
    (s) => {
      const groups = new Map();
      const rules = [
        [/(?:^|\/)classes\/(\w+)\.cls(?:-meta\.xml)?$/, "ApexClass"],
        [/(?:^|\/)triggers\/(\w+)\.trigger(?:-meta\.xml)?$/, "ApexTrigger"],
        [/(?:^|\/)lwc\/([\w-]+)(?:\/[\w.-]+)?$/, "LightningComponentBundle"],
        [/(?:^|\/)aura\/([\w-]+)(?:\/[\w.-]+)?$/, "AuraDefinitionBundle"],
        [/(?:^|\/)flows\/(\w+)\.flow-meta\.xml$/, "Flow"],
        [
          /(?:^|\/)permissionsets\/(\w+)\.permissionset-meta\.xml$/,
          "PermissionSet",
        ],
        [/(?:^|\/)objects\/(\w+)\/\1\.object-meta\.xml$/, "CustomObject"],
        [
          /(?:^|\/)objects\/(\w+)\/fields\/(\w+)\.field-meta\.xml$/,
          "CustomField",
        ],
        [
          /(?:^|\/)objects\/(\w+)\/validationRules\/(\w+)\.validationRule-meta\.xml$/,
          "ValidationRule",
        ],
        [
          /(?:^|\/)objects\/(\w+)\/recordTypes\/(\w+)\.recordType-meta\.xml$/,
          "RecordType",
        ],
        [
          /(?:^|\/)objects\/(\w+)\/listViews\/(\w+)\.listView-meta\.xml$/,
          "ListView",
        ],
      ];
      for (const raw of s.split(/\r?\n/)) {
        const path = raw.trim().replaceAll("\\", "/");
        if (!path) continue;
        const rule = rules.find(([pattern]) => pattern.test(path));
        checkInput(rule, "Unsupported metadata path: " + path);
        const [pattern, type] = rule;
        if (!groups.has(type)) groups.set(type, new Set());
        groups.get(type).add(path.match(pattern).slice(1).join("."));
      }
      return (
        '<Package xmlns="http://soap.sforce.com/2006/04/metadata">\n' +
        [...groups]
          .map(
            ([type, members]) =>
              "  <types>\n" +
              [...members]
                .map((x) => "    <members>" + x + "</members>")
                .join("\n") +
              "\n    <name>" +
              type +
              "</name>\n  </types>",
          )
          .join("\n") +
        "\n  <version>62.0</version>\n</Package>"
      );
    },
  );
  sf(
    "Apex HTTP Integration",
    "Generate a Named Credential POST callout from a JSON example.",
    '{"name":"Sample"}',
    (s) => {
      const data = JSON.stringify(JSON.parse(s))
        .replaceAll("\\", "\\\\")
        .replaceAll("'", "\\'");
      return (
        "public with sharing class ApiClient {\n    public static Object send() {\n        HttpRequest req = new HttpRequest();\n        req.setEndpoint('callout:" +
        api(val("cred")) +
        "');\n        req.setMethod('POST');\n        req.setHeader('Content-Type', 'application/json');\n        req.setBody('" +
        data +
        "');\n        HttpResponse res = new Http().send(req);\n        if (res.getStatusCode() < 200 || res.getStatusCode() >= 300) throw new CalloutException(res.getStatus());\n        return String.isBlank(res.getBody()) ? null : JSON.deserializeUntyped(res.getBody());\n    }\n}"
      );
    },
    field("Named Credential", "cred", "Loan_API"),
  );
  sf(
    "Formula Validator",
    "Check parentheses, quoted text and missing arguments locally. No org schema validation.",
    'IF(ISBLANK(Name), "Missing", Name)',
    (s) => {
      let depth = 0,
        q = "";
      for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (q) {
          if (c === "\\") i++;
          else if (c === q) q = "";
          continue;
        }
        if (c === '"' || c === "'") q = c;
        if (c === "(") depth++;
        if (c === ")" && --depth < 0)
          return "Unexpected closing parenthesis at " + (i + 1);
        if (
          c === "," &&
          (/[,(]\s*$/.test(s.slice(0, i)) || /^\s*\)/.test(s.slice(i + 1)))
        )
          return "Missing argument at " + (i + 1);
      }
      return q
        ? "Unclosed string"
        : depth
          ? "Missing " + depth + " closing parentheses"
          : "Basic structure passed. Confirm field types and functions in Salesforce.";
    },
  );
  sf(
    "Governor Limit Chart",
    "Paste Apex limit lines to visualize consumption.",
    "Number of SOQL queries: 84 out of 100\nMaximum CPU time: 2100 out of 10000",
    (s) =>
      [...s.matchAll(/([^:\n]+):\s*(\d+)\s+out of\s+([1-9]\d*)/gi)]
        .map(([, label, a, b]) => {
          const n = Math.min(20, Math.round((a / b) * 20));
          return (
            label.trim() +
            " " +
            ((100 * a) / b).toFixed(1) +
            "%\n" +
            "█".repeat(n) +
            "░".repeat(20 - n) +
            " " +
            a +
            "/" +
            b
          );
        })
        .join("\n") || "No limit lines found.",
  );
  sf(
    "SOQL Playground",
    "Practice SELECT, equality filters and LIMIT on local sample Accounts.",
    query,
    (s) => {
      const m = s.match(
        /^select\s+([\w, ]+)\s+from\s+account(?:\s+where\s+(\w+)\s*=\s*'([^']*)')?(?:\s+limit\s+(\d+))?$/i,
      );
      checkInput(
        m,
        "Use SELECT fields FROM Account with optional WHERE field = 'value' and LIMIT.",
      );
      const rows = [
        { Id: "001", Name: "Lotus", Industry: "Retail" },
        { Id: "002", Name: "Vista", Industry: "Banking" },
        { Id: "003", Name: "Pine", Industry: "Retail" },
      ];
      const key = (x) => {
        const k = Object.keys(rows[0]).find(
          (k) => k.toLowerCase() === x.trim().toLowerCase(),
        );
        checkInput(k, "Available fields: Id, Name, Industry");
        return k;
      };
      const fields = m[1].split(",").map(key);
      return JSON.stringify(
        rows
          .filter((r) => !m[2] || r[key(m[2])] === m[3])
          .slice(0, Number(m[4] ?? 3))
          .map((r) => Object.fromEntries(fields.map((k) => [k, r[k]]))),
        null,
        2,
      );
    },
  );
  sf(
    "Apex Loop Practice",
    "Step through a simulated Apex integer loop. Change the list or operation.",
    "2, 4, 6",
    (s) => {
      let total = 0;
      const op = val("operation");
      return (
        "Integer total = 0;\nfor (Integer n : new List<Integer>{" +
        s +
        "}) { total += " +
        op +
        "; }\n\n" +
        s
          .split(",")
          .map((x) => {
            checkInput(
              /^-?\d+$/.test(x.trim()),
              "Use comma-separated integers.",
            );
            const n = +x;
            total += op === "n" ? n : n * n;
            checkInput(
              Number.isSafeInteger(total) &&
                total >= -2147483648 &&
                total <= 2147483647,
              "Integer overflow",
            );
            return "n = " + n + " → total = " + total;
          })
          .join("\n")
      );
    },
    choice("Add each term", "operation", ["n", "n * n"]),
  );
}
