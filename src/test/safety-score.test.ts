import { describe, expect, it } from "vitest";
import { riskCategory, safetyScore } from "@/lib/sim-data";

describe("safety scoring", () => {
  it("70 and above is Low risk", () => expect(riskCategory(70)).toBe("Low risk"));
  it("50-69 is Moderate risk", () => expect(riskCategory(69)).toBe("Moderate risk"));
  it("below 50 is High risk", () => expect(riskCategory(49)).toBe("High risk"));
  it("weights sum to 100% so all-80 factors score 80", () =>
    expect(safetyScore({ lighting: 80, roadWidth: 80, isolation: 80, pedestrians: 80, travelTime: 80, facilities: 80 })).toBe(80));
});
