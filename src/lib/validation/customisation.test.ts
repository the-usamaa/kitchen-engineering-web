import { describe, expect, it } from "vitest";

import { asksForCustomisation, customisationRequest, withCustomisation } from "./customisation";

describe("customisation", () => {
  it("leaves the message alone when the box isn't ticked", () => {
    expect(withCustomisation("Two pieces", { customisation: "ignored" })).toBe("Two pieces");
    expect(customisationRequest({ customisation: "ignored" })).toBeNull();
  });
  it("leads the stored message with the request", () => {
    const stored = withCustomisation("Urgent", { customise: true, customisation: "Wider" });
    expect(stored).toBe("Customisation: Wider\n\nUrgent");
    expect(asksForCustomisation(stored)).toBe(true);
  });
  it("says so when no details were given", () => {
    expect(customisationRequest({ customise: true, customisation: "" })).toBe(
      "requested, details not given.",
    );
  });
});
