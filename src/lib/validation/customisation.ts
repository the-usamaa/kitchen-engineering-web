import { z } from "zod";

/** The "I want it customised" tick box and its text, shared by every enquiry form. */
export const customisationFields = {
  customise: z.boolean().optional(),
  customisation: z.string().trim().max(1000).optional().default(""),
};

type Customisation = { customise?: boolean; customisation?: string };

const PREFIX = "Customisation: ";

/** What they asked to change, or null when the box isn't ticked. */
export function customisationRequest({ customise, customisation }: Customisation): string | null {
  if (!customise) return null;
  return customisation || "requested, details not given.";
}

/** The stored message: a customisation request leads, so it stands out in the dashboard. */
export function withCustomisation(message: string, data: Customisation): string {
  const request = customisationRequest(data);
  return request ? `${PREFIX}${request}\n\n${message}` : message;
}

export const asksForCustomisation = (message: string) => message.startsWith(PREFIX);
