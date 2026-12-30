import { describe, it, expect } from "vitest";
import { characters, glossary } from "@/data";
import {
  ABILITY_CATEGORIES,
  CATEGORY_LABEL,
  CATEGORY_BG_CLASS,
  CATEGORY_ICON,
  CHARACTER_TYPES,
  TYPE_LABEL,
  TYPE_ICON,
  type AbilityCategory,
  type CharacterType,
} from "@/lib/categories";

describe("category and type helpers", () => {
  it("lists exactly the six official ability categories", () => {
    // rules: src/data/README.md "category (6 barev)" lists the six categories
    const official: readonly AbilityCategory[] = [
      "pohybove",
      "obranne",
      "utocne",
      "konspiracni",
      "ovladaci-panel",
      "doplnkove",
    ];
    // rules: src/data/README.md "category (6 barev)"
    expect([...ABILITY_CATEGORIES].sort()).toEqual([...official].sort());
  });

  it("labels and styles every category used in the data", () => {
    const used = new Set<AbilityCategory>();
    for (const c of characters) {
      for (const a of [...c.abilities, ...c.revealAbilities]) used.add(a.category);
    }
    for (const g of glossary) {
      if (g.category !== undefined) used.add(g.category);
    }
    for (const category of used) {
      // rules: src/lib/categories.ts:27-34 CATEGORY_LABEL labels every category
      expect(CATEGORY_LABEL[category]).toBeTruthy();
      // rules: src/lib/categories.ts:36-43 CATEGORY_BG_CLASS styles every category
      expect(CATEGORY_BG_CLASS[category]).toMatch(/^bg-cat-/);
      // rules: src/lib/categories.ts:61-68 CATEGORY_ICON provides an icon for every category
      expect(CATEGORY_ICON[category]).toBeDefined();
    }
  });

  it("lists every character type with a label and icon", () => {
    // rules: src/data/schema.ts:15 CharacterType values
    const official: readonly CharacterType[] = ["clovek", "robot", "data", "predmet"];
    // rules: src/data/schema.ts:15 CharacterType values
    expect([...CHARACTER_TYPES].sort()).toEqual([...official].sort());
    for (const type of CHARACTER_TYPES) {
      // rules: src/lib/categories.ts:54-59 TYPE_LABEL labels every character type
      expect(TYPE_LABEL[type]).toBeTruthy();
      // rules: src/lib/categories.ts:70-75 TYPE_ICON provides an icon for every character type
      expect(TYPE_ICON[type]).toBeDefined();
    }
    for (const c of characters) {
      // rules: src/data/schema.ts:15 character types come from the schema enum
      expect(official).toContain(c.type);
    }
  });
});
