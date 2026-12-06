import test from "node:test";
import assert from "node:assert/strict";
import { readSearchFilters, buildSearchPermalink } from "../src/lib/search-permalink.ts";

const defaults = {
  query: "", neighborhood: "all", workspaceType: "all",
  teamSize: "any", amenity: "any", budget: "any", sort: "recommended",
};
const allowed = {
  neighborhoods: new Set(["Downtown Montreal", "Old Montreal"]),
  workspaceTypes: new Set(["coworking", "meeting-room", "private-office"]),
  amenities: new Set(["wifi", "parking", "conference"]),
};

test("round-trips all 7 available search filters on English and French pages", () => {
  const f = { query: "Meeting room", neighborhood: "Old Montreal",
    workspaceType: "meeting-room", teamSize: "small",
    amenity: "wifi", budget: "mid", sort: "priceAsc" };
  for (const pathname of ["/", "/fr/espace-coworking/montreal-qc"]) {
    const url = buildSearchPermalink({ origin: "https://co-work.ca", pathname }, f, defaults, allowed);
    const parsed = new URL(url);
    assert.equal(parsed.pathname, pathname);
    assert.equal(parsed.hash, "#locations");
    assert.deepEqual(readSearchFilters(parsed.search, defaults, allowed), f);
  }
});

test("unknown or crafted query values never become active filters", () => {
  const result = readSearchFilters(
    "?cw_area=<script>&cw_type=not-a-space&cw_team=whatever&cw_feature=unknown" +
      "&cw_budget=-1&cw_sort=invalid&cw_q=%00%0AHire%20me%20%20%20now",
    defaults, allowed,
  );
  assert.deepEqual(result, { ...defaults, query: "Hire me now" });
});

test("serialized URL strips unrelated parameters, callback tokens and old fragments", () => {
  const result = buildSearchPermalink(
    { origin: "https://co-work.ca", pathname: "/fr/espace-coworking/montreal-qc" },
    { ...defaults, query: "Private office", amenity: "parking" },
    defaults, allowed,
  );
  assert.ok(result.startsWith("https://co-work.ca/fr/espace-coworking/montreal-qc?"));
  assert.ok(!result.includes("token_hash"));
  assert.ok(!result.includes("access_token"));
  assert.ok(!result.includes("utm_"));
  assert.equal(new URL(result).searchParams.get("cw_feature"), "parking");
});

test("unapproved filters cannot be injected into a shareable URL", () => {
  const url = buildSearchPermalink(
    { origin: "https://co-work.ca", pathname: "/" },
    { ...defaults, amenity: "private-secret", workspaceType: "unknown", neighborhood: "<b>Other</b>" },
    defaults, allowed,
  );
  assert.equal(url, "https://co-work.ca/#locations");
});

test("only HTTPS origins, except localhost development, may create links", () => {
  assert.throws(() => buildSearchPermalink(
    { origin: "http://co-work.ca", pathname: "/" }, defaults, defaults, allowed,
  ), /HTTPS/);
  assert.equal(buildSearchPermalink(
    { origin: "http://localhost:3000", pathname: "/" }, defaults, defaults, allowed,
  ), "http://localhost:3000/#locations");
});

test("excessively long search text is trimmed and bounded", () => {
  const r = readSearchFilters("?cw_q=" + "A".repeat(300), defaults, allowed);
  assert.equal(r.query.length, 80);
  assert.equal(r.query, "A".repeat(80));
});
