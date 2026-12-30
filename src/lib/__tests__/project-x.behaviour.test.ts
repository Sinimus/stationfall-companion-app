import { describe, it, expect } from "vitest";
import { projectsX } from "@/data";
import { projectsModifying } from "@/lib/project-x";

describe("projectsModifying rules", () => {
  it("returns empty for an empty target id", () => {
    // rules: src/lib/project-x.ts:14-16 unknown target ids return []
    expect(projectsModifying("")).toEqual([]);
  });

  it("returns exactly the Project X modifications for each target", () => {
    const targetIds = [...new Set(projectsX.flatMap((p) => (p.modifies ?? []).map((m) => m.targetId)))];
    const bad: string[] = [];
    for (const targetId of targetIds) {
      const actual = projectsModifying(targetId)
        .map((m) => `${m.projectX.id}:${m.note}`)
        .sort();
      const expected = projectsX
        .flatMap((p) => (p.modifies ?? []).filter((m) => m.targetId === targetId).map((m) => `${p.id}:${m.note}`))
        .sort();
      // rules: src/lib/project-x.ts:5-11 reverse index of projectsX modifies
      if (JSON.stringify(actual) !== JSON.stringify(expected)) bad.push(targetId);
    }
    // rules: src/lib/project-x.ts:5-11 reverse index of projectsX modifies
    expect(bad).toEqual([]);
  });
});
