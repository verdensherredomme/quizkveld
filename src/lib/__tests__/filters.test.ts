import { describe, expect, it } from "vitest";
import { filterParams, searchKey } from "../filters.js";

describe("shareable quiz filters", () => {
  const all = { sted: "", ukedag: "", kategori: "", sok: "" };

  it("distinguishes a national search from the default place", () => {
    expect(filterParams(all, "Oslo").toString()).toBe("sted=");
    expect(filterParams(all, "").toString()).toBe("");
    expect(filterParams({ ...all, sted: "Oslo" }, "Oslo", "?sted=&kategori=film&ref=abc").toString())
      .toBe("ref=abc");
  });

  it("round-trips Norwegian names and punctuation in the search", () => {
    const filters = { sted: "Bø i Telemark", ukedag: "lordag", kategori: "musikk", sok: "Rock & roll" };
    const url = new URL(`https://example.org/?${filterParams(filters, "Oslo")}`);
    expect(Object.fromEntries(url.searchParams)).toEqual(filters);
  });
});

describe("directory and quiz search", () => {
  it.each([
    ["Tromsø", " tromso "],
    ["Bærum", "baerum"],
    ["Café Sør", "CAFE   sor"],
    ["O’Connors", "O'Connors"],
    ["Ålgård", "algard"],
  ])("finds %s without special characters", (name, query) => {
    expect(searchKey(name)).toBe(searchKey(query));
  });
});
