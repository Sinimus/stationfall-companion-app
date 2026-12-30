import { describe, it, expect } from "vitest";
import { splitText } from "@/lib/linkify";

describe("splitText branches", () => {
  it("returns an empty array for empty input", () => {
    // rules: src/lib/linkify.ts:28-40 splitText yields no parts when there is no text
    expect(splitText("")).toEqual([]);
  });

  it("returns unlinked text intact when nothing matches", () => {
    const parts = splitText("xyzqv 98765");
    // rules: src/lib/linkify.ts:39 trailing text stays unlinked when no name matches
    expect(parts).toHaveLength(1);
    // rules: src/lib/linkify.ts:39 trailing text stays unlinked when no name matches
    expect(parts[0].text).toBe("xyzqv 98765");
    // rules: src/lib/linkify.ts:39 trailing text stays unlinked when no name matches
    expect(parts[0].ref).toBeUndefined();
  });

  it("splits gaps and multiple matches while preserving the original text", () => {
    const source = "xyz Antihmota a Kufřík.";
    const parts = splitText(source);
    // rules: src/lib/linkify.ts:31-39 each match emits the preceding gap, the link and the trailing gap
    expect(parts).toEqual([
      { text: "xyz " },
      { text: "Antihmota", ref: { kind: "glossary", id: "antihmota" } },
      { text: " a " },
      { text: "Kufřík", ref: { kind: "glossary", id: "kufrik" } },
      { text: "." },
    ]);
    // rules: src/lib/linkify.ts:31-39 splitText never drops or rewrites text
    expect(parts.map((p) => p.text).join("")).toBe(source);
  });

  it("matches case-insensitively and keeps the original casing of the match", () => {
    const linked = splitText("ANTIHMOTA je zde.").find((p) => p.ref !== undefined);
    // rules: src/lib/linkify.ts:26 regex flag i matches case-insensitively; line 36 keeps match text
    expect(linked?.text).toBe("ANTIHMOTA");
    // rules: src/lib/linkify.ts:35-36 the matched name resolves to its glossary term
    expect(linked?.ref).toEqual({ kind: "glossary", id: "antihmota" });
  });

  it("links the whole longer name when it contains a shorter linkable name", () => {
    // rules: src/lib/linkify.ts:24 longest-name-first matches "Nouzový únikový modul" whole
    expect(splitText("Nouzový únikový modul")).toEqual([
      { text: "Nouzový únikový modul", ref: { kind: "section", id: "nouzovy-unikovy-modul" } },
    ]);
    // rules: src/lib/linkify.ts:24 longest-name-first matches "Provizorní oprava" whole
    expect(splitText("Provizorní oprava")).toEqual([
      { text: "Provizorní oprava", ref: { kind: "glossary", id: "provizorni-oprava" } },
    ]);
  });

  it("does not link a name inside a longer word", () => {
    // rules: src/lib/linkify.ts:26 (?<![\p{L}]) keeps "Data" from matching inside "metadata"
    expect(splitText("metadata")).toEqual([{ text: "metadata" }]);
  });
});
