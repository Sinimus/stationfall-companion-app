import { describe, it, expect } from "vitest";
import { search } from "@/lib/search";

describe("search rules", () => {
  it("returns no results for empty and whitespace-only queries", () => {
    for (const query of ["", " ", "   ", "\t\n"]) {
      // rules: src/lib/search.ts:71 "if (query.trim() === \"\") return []"
      expect(search(query)).toEqual([]);
    }
  });

  it("folds query and indexed text case", () => {
    // rules: src/lib/search.ts:70 search() is case-insensitive through MiniSearch
    expect(search("ANTIHMOTA").some((r) => r.type === "glossary" && r.id === "antihmota")).toBe(true);
    // rules: src/lib/search.ts:70 search() is case-insensitive through MiniSearch
    expect(search("AgEnTkA").some((r) => r.type === "character" && r.id === "agentka")).toBe(true);
  });

  it("finds terms with diacritics when queried without them", () => {
    // rules: src/lib/search.ts:44 fuzzy 0.2 lets a query without háčky match within edit distance
    expect(search("hasak").some((r) => r.type === "glossary" && r.id === "hasak")).toBe(true);
    // rules: src/lib/search.ts:44 fuzzy 0.2 lets a query without háčky match within edit distance
    expect(search("uplatek").some((r) => r.type === "glossary" && r.id === "uplatek")).toBe(true);
  });

  it("ranks an exact name above a mention in another entry", () => {
    const results = search("Kyborg");
    // rules: src/lib/search.ts:44 title boost ranks the exact title above body mentions
    const exact = results.findIndex((r) => r.type === "character" && r.id === "kyborg");
    // rules: src/lib/search.ts:44 title boost ranks the exact title above body mentions
    const mention = results.findIndex((r) => r.type === "character" && r.id === "spolecnik");
    // rules: src/lib/search.ts:44 title boost ranks the exact title above body mentions
    expect(exact).toBe(0);
    // rules: src/lib/search.ts:44 title boost ranks the exact title above body mentions
    expect(mention).toBeGreaterThan(exact);
  });

  it("reaches every indexed collection", () => {
    const cases = [
      { type: "character", query: "Agentka", id: "agentka" },
      { type: "glossary", query: "antihmota", id: "antihmota" },
      { type: "faq", query: "kamery", id: "kamery-zapnout-vypnout" },
      { type: "flow", query: "Detonace antihmoty", id: "detonace-antihmoty" },
      { type: "projectx", query: "hejno", id: "bojove-hejno" },
      { type: "section", query: "Apartmá", id: "apartma" },
    ];
    for (const c of cases) {
      // rules: src/lib/search.ts:19-39 indexes characters, glossary, faq, flows, projectsX and sections
      expect(search(c.query).some((r) => r.type === c.type && r.id === c.id)).toBe(true);
    }
  });

  it("ranks an exact glossary name above entries that only mention it", () => {
    // rules: src/lib/search.ts:44 title boost puts the exact glossary name at result 0
    expect(search("Vyřazená")[0]).toMatchObject({ type: "glossary", id: "vyrazena" });
  });

  it("finds a glossary term from a short prefix of its name", () => {
    // rules: src/lib/search.ts:44 prefix: true matches partial words typed on a phone
    expect(search("antih").some((r) => r.type === "glossary" && r.id === "antihmota")).toBe(true);
  });

  it("finds a glossary term by its HP alias", () => {
    // rules: src/lib/search.ts:29 aliases from glossary.json are indexed in the body
    expect(search("HP")[0]).toMatchObject({ type: "glossary", id: "hracova-postava" });
  });

  it("finds sections by the Czech name of their actions", () => {
    const sectionIds = search("Rušičky")
      .filter((r) => r.type === "section")
      .map((r) => r.id);
    // rules: src/lib/search.ts:37 section body indexes action names via glossaryById
    expect(sectionIds).toContain("hlavni-pocitac");
    // rules: src/lib/search.ts:37 section body indexes action names via glossaryById
    expect(sectionIds).toContain("bezpecnostni-stanice");
  });

  it("expands an upper-case synonym to its weapons", () => {
    const ids = search("Zbraň").map((r) => r.id);
    // rules: src/lib/search.ts:63 expandQuery lowercases query tokens before SYNONYMS lookup
    expect(ids).toContain("hasak");
    // rules: src/lib/search.ts:63 expandQuery lowercases query tokens before SYNONYMS lookup
    expect(ids).toContain("pistole");
  });
});
