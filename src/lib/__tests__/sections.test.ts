import { describe, it, expect } from "vitest";
import { sections } from "@/data";
import {
  sectionById,
  ZONE_ORDER,
  ZONE_LABEL,
  ZONE_ICON,
  GRAVITY_LABEL,
  GRAVITY_ICON,
} from "@/lib/sections";

describe("section helpers", () => {
  it("maps every section id to its section and handles unknown ids", () => {
    // rules: src/lib/sections.ts:5 sectionById contains every section from sections.json
    expect(sectionById.size).toBe(sections.length);
    for (const section of sections) {
      // rules: src/lib/sections.ts:5 sectionById contains every section from sections.json
      expect(sectionById.get(section.id)).toEqual(section);
    }
    // rules: src/lib/sections.ts:5 Map lookup returns undefined for unknown ids
    expect(sectionById.get("nonexistent-xyz")).toBeUndefined();
    // rules: src/lib/sections.ts:5 Map lookup returns undefined for empty ids
    expect(sectionById.get("")).toBeUndefined();
  });

  it("covers every schema zone with an order entry, label and icon", () => {
    // rules: src/data/schema.ts:127-133 five section zones
    const schemaZones = [
      "horni-prstenec",
      "dolni-prstenec",
      "centralni-osa",
      "unikovy-modul",
      "specialni",
    ];
    // rules: src/lib/sections.ts:9-15 ZONE_ORDER lists every schema zone once
    expect([...ZONE_ORDER].sort()).toEqual([...schemaZones].sort());
    for (const zone of ZONE_ORDER) {
      // rules: src/lib/sections.ts:17-23 ZONE_LABEL labels every zone
      expect(ZONE_LABEL[zone]).toBeTruthy();
      // rules: src/lib/sections.ts:30-36 ZONE_ICON provides an icon for every zone
      expect(ZONE_ICON[zone]).toBeDefined();
    }
    for (const section of sections) {
      // rules: src/lib/sections.ts:9-15 every section zone appears in ZONE_ORDER
      expect(ZONE_ORDER).toContain(section.zone);
    }
  });

  it("covers every schema gravity with a label and icon", () => {
    // rules: src/data/schema.ts:155 gravities "gravitace" and "nulova"
    const schemaGravities: readonly ("gravitace" | "nulova")[] = ["gravitace", "nulova"];
    for (const gravity of schemaGravities) {
      // rules: src/lib/sections.ts:25-28 GRAVITY_LABEL labels every gravity
      expect(GRAVITY_LABEL[gravity]).toBeTruthy();
      // rules: src/lib/sections.ts:38-41 GRAVITY_ICON provides an icon for every gravity
      expect(GRAVITY_ICON[gravity]).toBeDefined();
    }
    for (const section of sections) {
      // rules: src/lib/sections.ts:25-41 gravity values come from the schema enum
      expect(schemaGravities).toContain(section.gravity);
    }
  });
});
