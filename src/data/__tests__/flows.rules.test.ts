import { describe, it, expect } from "vitest";
import { flows, flowIds } from "@/data";

describe("flow rules", () => {
  it("contains every flow listed in the data README", () => {
    // rules: src/data/README.md "Flows (průvodci)" lists these four flow ids
    const listed = [
      "konec-hry-scoring",
      "detonace-antihmoty",
      "uroven-energie-blackout",
      "spusteni-projektu-x-flow",
    ];
    // rules: src/data/README.md "Flows (průvodci)"
    expect(listed.filter((id) => !flowIds.has(id))).toEqual([]);
  });

  it("gives every flow steps whose ruleRefs resolve to manual clauses 1 to 18", () => {
    const bad: string[] = [];
    for (const flow of flows) {
      for (const step of flow.steps) {
        // rules: src/data/schema.ts:75-82 flow steps carry title, body and ruleRefs
        if (step.title.trim() === "" || step.body.trim() === "") bad.push(`${flow.id}:empty-step`);
        for (const ref of step.ruleRefs ?? []) {
          const clause = Number(ref.split(".")[0]);
          // rules: src/data/README.md "ruleRefs ... klauzule 1–18"
          if (!/^\d+(?:\.\d+)*$/.test(ref) || clause < 1 || clause > 18) {
            bad.push(`${flow.id}:${ref}`);
          }
        }
      }
    }
    // rules: src/data/README.md "ruleRefs ... klauzule 1–18"
    expect(bad).toEqual([]);
  });

  it("lists the end-game scoring steps in the order given by the teaching guide", () => {
    const flow = flows.find((f) => f.id === "konec-hry-scoring");
    // rules: src/data/README.md "1. konec-hry-scoring — Pád stanice a počítání bodů"
    expect(flow).toBeDefined();
    if (flow === undefined) return;
    // rules: docs/how-to-teach.html "Závěrečná sekvence — přesně v tomto pořadí"
    const numbered = flow.steps
      .slice(1)
      .map((step) => /^(\d+[a-d]?)\./.exec(step.title)?.[1]);
    // rules: docs/how-to-teach.html steps 1 Antihmota, 2 Odhalení, 3 data, 4 scoring (a-d), 5 Vítěz
    expect(numbered).toEqual(["1", "2", "3", "4a", "4b", "4c", "4d", "5"]);
    // rules: docs/how-to-teach.html "Závěrečná sekvence — přesně v tomto pořadí"
    expect(flow.steps[0].title.toLowerCase()).toContain("pád stanice");
    // rules: docs/how-to-teach.html step 1 "Antihmota"
    expect(flow.steps[1].title).toContain("Antihmota");
    // rules: docs/how-to-teach.html step 2 "Odhalení všech"
    expect(flow.steps[2].title).toContain("Odhalení");
    // rules: docs/how-to-teach.html step 3 "Poskytnutí dat"
    expect(flow.steps[3].title).toContain("Poskytnutí dat");
    // rules: docs/how-to-teach.html step 4 "Základní body"
    expect(flow.steps[4].title).toContain("Základní body");
    // rules: docs/how-to-teach.html step 4 "Bonusové body"
    expect(flow.steps[5].title).toContain("Bonusové body");
    // rules: docs/how-to-teach.html step 4 "Úplatky"
    expect(flow.steps[6].body.toLowerCase()).toContain("úplatek");
    // rules: docs/how-to-teach.html step 4 "−1 ... kostku vlivu mimo zásobu nad limit"
    expect(flow.steps[7].body).toContain("kostku vlivu mimo zásobu");
    // rules: docs/how-to-teach.html step 5 "Vítěz"
    expect(flow.steps[8].title).toContain("Vítěz");
  });

  it("keeps the tiebreaker branches in the order given by the teaching guide", () => {
    const flow = flows.find((f) => f.id === "konec-hry-scoring");
    // rules: src/data/README.md "1. konec-hry-scoring — Pád stanice a počítání bodů"
    expect(flow).toBeDefined();
    if (flow === undefined) return;
    const finalStep = flow.steps[flow.steps.length - 1];
    const branches = finalStep.branches ?? [];
    // rules: docs/how-to-teach.html "Tiebreakery (při shodě bodů)" has three ordered outcomes
    expect(branches).toHaveLength(3);
    // rules: docs/how-to-teach.html tiebreaker 1 is the points tie
    expect(branches[0].label.toLowerCase()).toContain("remíza");
    // rules: docs/how-to-teach.html tiebreaker 2 is the remaining tie
    expect(branches[1].label.toLowerCase()).toContain("stále");
    // rules: docs/how-to-teach.html "Více vítězů (velké hry)" is the 6+ player case
    expect(branches[2].body).toContain("6+");
  });
});
