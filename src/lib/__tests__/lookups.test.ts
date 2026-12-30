import { describe, it, expect } from "vitest";
import { characters, glossary, projectsX } from "@/data";
import {
  glossaryById,
  characterNameById,
  projectById,
  KIND_ORDER,
  KIND_LABEL,
  type GlossaryKind,
} from "@/lib/lookups";

describe("lookups", () => {
  it("maps every glossary id to its term and handles unknown ids", () => {
    // rules: src/lib/lookups.ts:3 glossaryById contains every glossary term
    expect(glossaryById.size).toBe(glossary.length);
    for (const term of glossary) {
      // rules: src/lib/lookups.ts:3 glossaryById contains every glossary term
      expect(glossaryById.get(term.id)).toEqual(term);
    }
    // rules: src/lib/lookups.ts:3 Map lookup returns undefined for unknown ids
    expect(glossaryById.get("nonexistent-xyz")).toBeUndefined();
    // rules: src/lib/lookups.ts:3 Map lookup returns undefined for empty ids
    expect(glossaryById.get("")).toBeUndefined();
  });

  it("maps every character id to its Czech name", () => {
    // rules: src/lib/lookups.ts:4-6 characterNameById contains every character name
    expect(characterNameById.size).toBe(characters.length);
    for (const character of characters) {
      // rules: src/lib/lookups.ts:4-6 characterNameById contains every character name
      expect(characterNameById.get(character.id)).toBe(character.nameCs);
    }
    // rules: src/lib/lookups.ts:4-6 Map lookup returns undefined for unknown ids
    expect(characterNameById.get("nonexistent-xyz")).toBeUndefined();
    // rules: src/lib/lookups.ts:4-6 Map lookup returns undefined for empty ids
    expect(characterNameById.get("")).toBeUndefined();
  });

  it("maps every Project X id to its card", () => {
    // rules: src/lib/lookups.ts:7 projectById contains every Project X card
    expect(projectById.size).toBe(projectsX.length);
    for (const project of projectsX) {
      // rules: src/lib/lookups.ts:7 projectById contains every Project X card
      expect(projectById.get(project.id)).toEqual(project);
    }
    // rules: src/lib/lookups.ts:7 Map lookup returns undefined for unknown ids
    expect(projectById.get("nonexistent-xyz")).toBeUndefined();
    // rules: src/lib/lookups.ts:7 Map lookup returns undefined for empty ids
    expect(projectById.get("")).toBeUndefined();
  });

  it("KIND_ORDER covers every glossary kind in the schema and data", () => {
    // rules: src/data/schema.ts:18-27 GlossaryKind has nine kinds
    const schemaKinds: readonly GlossaryKind[] = [
      "schopnost",
      "predmet",
      "data",
      "stav",
      "nebezpeci",
      "system",
      "sekce",
      "akce",
      "pojem",
    ];
    // rules: src/lib/lookups.ts:11-21 KIND_ORDER lists every glossary kind
    expect([...KIND_ORDER].sort()).toEqual([...schemaKinds].sort());
    for (const term of glossary) {
      // rules: src/lib/lookups.ts:11-21 KIND_ORDER covers every kind used in glossary.json
      expect(KIND_ORDER).toContain(term.kind);
    }
  });

  it("KIND_LABEL labels every glossary kind", () => {
    for (const kind of KIND_ORDER) {
      // rules: src/lib/lookups.ts:23-33 KIND_LABEL labels every glossary kind
      expect(KIND_LABEL[kind]).toBeTruthy();
    }
    for (const term of glossary) {
      // rules: src/lib/lookups.ts:23-33 KIND_LABEL labels every kind used in glossary.json
      expect(KIND_LABEL[term.kind]).toBeTruthy();
    }
  });
});
