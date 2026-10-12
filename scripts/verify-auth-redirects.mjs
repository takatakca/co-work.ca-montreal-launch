import assert from "node:assert/strict";
import { safeRedirect } from "../src/lib/safe-redirect.ts";

const accepted = [
  ["/", "/"],
  ["/admin/leads", "/admin/leads"],
  ["/dashboard?tab=activity", "/dashboard?tab=activity"],
  ["/fr/tableau-de-bord#notifications", "/fr/tableau-de-bord#notifications"],
  ["/foo?next=https://other.example/", "/foo?next=https://other.example/"],
];
for (const [input, expected] of accepted) assert.equal(safeRedirect(input), expected);

const blocked = [
  null, undefined, "", "https://evil.example/", "http://evil.example/",
  "javascript:alert(1)", "data:text/plain,hello", "admin/leads", 
  "//evil.example/", "/\\\\evil.example/", "/%5Cevil.example/",
  "/%2Fevil.example/", "/%0d%0aHost:evil.example", "/\t/evil.example",
  "/".padEnd(2100, "a"),
];
for (const input of blocked) assert.equal(safeRedirect(input), null, String(input));
console.log("CO-WORK auth redirect checks passed:", accepted.length, "allowed,", blocked.length, "blocked.");
