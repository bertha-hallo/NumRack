const { publicErrorMessage } = require("./groq.cjs");

const dump =
  'Groq request failed: 429 {"error":{"message":"OTPM qwen/qwen3.8-27b org_01"}}';
const out = publicErrorMessage(dump);
if (/groq|qwen|OTPM|org_01|429|\{/.test(out) && /groq|qwen|OTPM|org_01/.test(out)) {
  console.error("UNSAFE", out);
  process.exit(1);
}
if (!out.includes("busy")) {
  console.error("EXPECTED_BUSY", out);
  process.exit(1);
}
console.log("ok");
