import { describe, it, expect } from "vitest";
import { characters, glossary, flows, projectsX, faq, sections } from "@/data";

describe("data rules from README and schema", () => {
  it("uses kebab-case ASCII ids without diacritics in every collection", () => {
    const collections: { name: string; ids: string[] }[] = [
      { name: "characters", ids: characters.map((c) => c.id) },
      { name: "glossary", ids: glossary.map((g) => g.id) },
      { name: "flows", ids: flows.map((f) => f.id) },
      { name: "projectsX", ids: projectsX.map((p) => p.id) },
      { name: "faq", ids: faq.map((q) => q.id) },
      { name: "sections", ids: sections.map((s) => s.id) },
    ];
    const bad: string[] = [];
    for (const collection of collections) {
      for (const id of collection.ids) {
        // rules: src/data/README.md "id: kebab-case bez diakritiky"
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) bad.push(`${collection.name}:${id}`);
      }
    }
    // rules: src/data/README.md "id: kebab-case bez diakritiky"
    expect(bad).toEqual([]);
  });

  it("uses only the six official ability categories", () => {
    // rules: src/data/README.md "category (6 barev)"
    const official = new Set([
      "pohybove",
      "obranne",
      "utocne",
      "konspiracni",
      "ovladaci-panel",
      "doplnkove",
    ]);
    const bad: string[] = [];
    for (const c of characters) {
      for (const a of [...c.abilities, ...c.revealAbilities]) {
        if (!official.has(a.category)) bad.push(`${c.id}:${a.category}`);
      }
    }
    for (const g of glossary) {
      if (g.category !== undefined && !official.has(g.category)) bad.push(`${g.id}:${g.category}`);
    }
    // rules: src/data/README.md "category (6 barev)"
    expect(bad).toEqual([]);
  });

  it("uses only reference-manual clause numbers 1 to 18 in ruleRefs", () => {
    const refs: { owner: string; ref: string }[] = [];
    for (const g of glossary) {
      for (const ref of g.ruleRefs ?? []) refs.push({ owner: `glossary:${g.id}`, ref });
    }
    for (const f of flows) {
      for (const step of f.steps) {
        for (const ref of step.ruleRefs ?? []) refs.push({ owner: `flow:${f.id}`, ref });
      }
    }
    for (const q of faq) {
      for (const ref of q.ruleRefs ?? []) refs.push({ owner: `faq:${q.id}`, ref });
    }
    const bad: string[] = [];
    for (const { owner, ref } of refs) {
      // rules: src/data/README.md "ruleRefs ... klauzule 1–18"; sub-clauses keep the numeric dotted form
      if (!/^\d+(?:\.\d+)*$/.test(ref) || Number(ref.split(".")[0]) < 1 || Number(ref.split(".")[0]) > 18) {
        bad.push(`${owner}:${ref}`);
      }
    }
    // rules: src/data/README.md "ruleRefs ... klauzule 1–18"
    expect(bad).toEqual([]);
    // rules: src/data/README.md "Čísla klauzulí jsou v polích ruleRefs"
    expect(refs.length).toBeGreaterThan(0);
  });

  it("never puts an agenda '+' row before a row without '+'", () => {
    const bad: string[] = [];
    for (const c of characters) {
      c.agendas.forEach((agenda, index) => {
        if (!agenda.isPlus) return;
        // rules: src/data/README.md "agendas[].isPlus" needs the nearest preceding row without "+"
        const previous = c.agendas.slice(0, index).findLast((row) => !row.isPlus);
        if (previous === undefined) bad.push(`${c.id}#${index}`);
      });
    }
    // rules: src/data/README.md "agendas[].isPlus"
    expect(bad).toEqual([]);
  });

  it("gives Drony influence limit 0, no agendas and no reveal abilities", () => {
    const drony = characters.find((c) => c.id === "drony");
    // rules: src/data/README.md "Drony"
    expect(drony).toBeDefined();
    if (drony === undefined) return;
    // rules: src/data/README.md "Drony: nemají limit vlivu (uloženo 0)"
    expect(drony.influenceLimit).toBe(0);
    // rules: src/data/README.md "Drony: ... úkoly"
    expect(drony.agendas).toEqual([]);
    // rules: src/data/README.md "Drony: ... ani reveal schopnost"
    expect(drony.revealAbilities).toEqual([]);
  });

  it("omits startSection for characters with several start locations", () => {
    const multiStart = ["miliardar", "drony", "udrzbarske-klony"];
    // rules: src/data/README.md "Postavy s více startovními lokacemi (Miliardář, Drony, Údržbářské klony)"
    const missing = multiStart.filter((id) => !characters.some((c) => c.id === id));
    // rules: src/data/README.md "Postavy s více startovními lokacemi (Miliardář, Drony, Údržbářské klony)"
    expect(missing).toEqual([]);
    for (const id of multiStart) {
      const character = characters.find((c) => c.id === id);
      // rules: src/data/README.md "startSection vynecháno"
      expect(character?.startSection).toBeUndefined();
    }
  });

  it("stores Kyborg as a human", () => {
    const kyborg = characters.find((c) => c.id === "kyborg");
    // rules: src/data/README.md "Kyborg type: ... uloženo jako clovek"
    expect(kyborg).toBeDefined();
    if (kyborg === undefined) return;
    // rules: src/data/README.md "Kyborg type: ... uloženo jako clovek"
    expect(kyborg.type).toBe("clovek");
  });

  it("gives every FAQ entry a non-empty source", () => {
    const missing = faq.filter((q) => q.source === undefined || q.source.trim() === "").map((q) => q.id);
    // rules: src/data/README.md "Každá Q&A má pole source"
    expect(missing).toEqual([]);
  });

  it.fails(
    "RULE CONFLICT: every startItems id is a glossary predmet (source: src/data/schema.ts:60)",
    () => {
      // RULE CONFLICT: data gives kind "data" for tajemstvi-x (ids doktorka-hyde, doktorka-jekyll)
      const glossaryById = new Map(glossary.map((g) => [g.id, g]));
      const wrong: string[] = [];
      for (const c of characters) {
        for (const itemId of c.startItems ?? []) {
          const term = glossaryById.get(itemId);
          // rules: src/data/schema.ts:60 "Glosářová id předmětů, které postava vlastní na začátku hry"
          if (term?.kind !== "predmet") wrong.push(`${c.id} -> ${itemId} (${term?.kind ?? "missing"})`);
        }
      }
      // rules: src/data/schema.ts:60 "Glosářová id předmětů, které postava vlastní na začátku hry"
      expect(wrong).toEqual([]);
    },
  );
});
