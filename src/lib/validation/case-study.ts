import { z } from "zod";

export const metricSchema = z.object({
  label: z.string().trim().min(1).max(60),
  value: z.string().trim().min(1).max(30),
  note: z.string().trim().max(120).optional(),
});
export type Metric = z.infer<typeof metricSchema>;

export const metricsSchema = z.array(metricSchema).max(8);
export const tagsSchema = z.array(z.string().trim().min(1).max(40)).max(20);
