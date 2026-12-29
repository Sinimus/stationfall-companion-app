import { describe, it, expect } from "vitest";
import { characters } from "@/data";
import { charactersStartingWith } from "@/lib/start-items";

describe("charactersStartingWith rules", () => {
  it("returns empty for an empty item id", () => {
    // rules: src/lib/start-items.ts:12-14 unknown item ids return []
    expect(charactersStartingWith("")).toEqual([]);
  });

  it("returns exactly the characters whose startItems contain the item", () => {
    const itemIds = [...new Set(characters.flatMap((c) => c.startItems ?? []))];
    const bad: string[] = [];
    for (const itemId of itemIds) {
      const actual = charactersStartingWith(itemId)
        .map((c) => c.id)
        .sort();
      const expected = characters
        .filter((c) => (c.startItems ?? []).includes(itemId))
        .map((c) => c.id)
        .sort();
      // rules: src/lib/start-items.ts:12-14 reverse index of character startItems
      if (JSON.stringify(actual) !== JSON.stringify(expected)) bad.push(itemId);
    }
    // rules: src/lib/start-items.ts:12-14 reverse index of character startItems
    expect(bad).toEqual([]);
  });
});
