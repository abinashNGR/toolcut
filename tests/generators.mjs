import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const source = readFileSync(new URL("../hub.js", import.meta.url));
const { inferWrapper, bulkData } = await import(
  "data:text/javascript;base64," + source.toString("base64")
);
test("Apex merges nested fields and handles collisions and mixed arrays", () => {
  const output = inferWrapper({
    rows: [{ id: 2 }, { id: "x", class: true, "a-b": 1, "a b": 2 }],
  });
  for (const text of [
    "Object id;",
    "Boolean json_class;",
    "Decimal a_b;",
    "Decimal a_b_2;",
  ])
    assert.ok(output.includes(text), output);
});
test("200 rows produce one insert and reject nested data", () => {
  const generate = (data) =>
    bulkData(
      "Account",
      data,
      (x) => x,
      (x) => x,
    );
  const output = generate(
    Array.from({ length: 200 }, (_, i) => ({ Name: "Sample " + i })),
  );
  assert.equal(output.match(/new Account\(/g).length, 200);
  assert.equal(output.match(/insert records;/g).length, 1);
  assert.throws(() => generate([{ Name: {} }]));
  assert.throws(() => generate([]));
});

test("Wrapper highlights keys missing in sample records",()=>{
  assert.match(inferWrapper([{Name:"Demo"},{}]), /String Name; .*Missing in some sample records/);
});
test("Wrapper names reserve nested type identifiers", () => {
  const result = inferWrapper({account:{id:"A"}}, "AccountItem");
  assert.equal((result.match(/class AccountItem\s/g) || []).length, 1);
  assert.throws(() => inferWrapper({}, "Class"), /reserved/);
});
