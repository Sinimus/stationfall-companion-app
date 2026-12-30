import { describe, it, expect } from "vitest";
import { faq } from "@/data";
import { faqFor } from "@/lib/faq";

describe("faqFor rules", () => {
  it("returns empty for an empty target id", () => {
    // rules: src/lib/faq.ts:12-14 unknown target ids return []
    expect(faqFor("")).toEqual([]);
  });

  it("returns exactly the FAQ entries whose seeAlso includes the target", () => {
    const targets = [...new Set(faq.flatMap((entry) => entry.seeAlso ?? []))];
    const bad: string[] = [];
    for (const target of targets) {
      const actual = faqFor(target).map((entry) => entry.id).sort();
      const expected = faq
        .filter((entry) => (entry.seeAlso ?? []).includes(target))
        .map((entry) => entry.id)
        .sort();
      // rules: src/lib/faq.ts:4-10 reverse-indexes every FAQ seeAlso reference
      if (JSON.stringify(actual) !== JSON.stringify(expected)) bad.push(target);
    }
    // rules: src/lib/faq.ts:4-10 reverse-indexes every FAQ seeAlso reference
    expect(bad).toEqual([]);
  });
});
