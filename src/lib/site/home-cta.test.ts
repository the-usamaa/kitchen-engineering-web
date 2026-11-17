import { describe, expect, it } from "vitest";

import { START_CHOICES, startChoice } from "./home-cta";

describe("startChoice", () => {
  it("builds label and message per business type", () => {
    expect(startChoice("bakery")).toEqual({
      label: "Bakery",
      button: "Plan my bakery on WhatsApp",
      message: "Hi KE, I'm setting up a bakery and need help with the kitchen.",
    });
    expect(startChoice("hotel").button).toBe("Plan my hotel kitchen on WhatsApp");
    expect(startChoice("other")).toEqual({
      label: "Something else",
      button: "Talk to us on WhatsApp",
      message: "Hi KE, I'm planning a commercial kitchen and need some advice.",
    });
    expect(START_CHOICES.map((c) => c.id)).toEqual([
      "cafe",
      "restaurant",
      "bakery",
      "hotel",
      "cloud",
      "other",
    ]);
  });
});
