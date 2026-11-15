export const START_CHOICES = [
  { id: "cafe", label: "Café", noun: "a café", short: "café" },
  { id: "restaurant", label: "Restaurant", noun: "a restaurant", short: "restaurant" },
  { id: "bakery", label: "Bakery", noun: "a bakery", short: "bakery" },
  { id: "hotel", label: "Hotel", noun: "a hotel kitchen", short: "hotel kitchen" },
  { id: "cloud", label: "Cloud kitchen", noun: "a cloud kitchen", short: "cloud kitchen" },
  { id: "other", label: "Something else", noun: "", short: "" },
] as const;

export type StartChoiceId = (typeof START_CHOICES)[number]["id"];

/** Button label and WhatsApp message for a business type chosen in the closing section. */
export function startChoice(id: StartChoiceId): { label: string; button: string; message: string } {
  const c = START_CHOICES.find((x) => x.id === id) ?? START_CHOICES[START_CHOICES.length - 1];
  if (c.id === "other") {
    return {
      label: c.label,
      button: "Talk to us on WhatsApp",
      message: "Hi KE, I'm planning a commercial kitchen and need some advice.",
    };
  }
  return {
    label: c.label,
    button: `Plan my ${c.short} on WhatsApp`,
    message: `Hi KE, I'm setting up ${c.noun} and need help with the kitchen.`,
  };
}
