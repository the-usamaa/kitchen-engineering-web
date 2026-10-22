import { z } from "zod";

import { USER_ROLES } from "@/config/constants";
import { m } from "@/lib/forms/meta";
import { emailSchema } from "./auth";

export const USER_ROLE_LABELS = {
  admin: "Admin — everything, including users, settings and redirects",
  editor: "Editor — content, media and enquiries",
} as const;

const nameField = z
  .string()
  .trim()
  .min(1, "Enter a name")
  .max(80)
  .meta(m("Name", { help: "Shown in the dashboard and the audit log." }));
const roleField = z.enum(USER_ROLES).meta(m("Role", { optionLabels: USER_ROLE_LABELS }));

export const inviteUserSchema = z.object({
  name: nameField,
  email: emailSchema.meta(
    m("Email", {
      widget: "email",
      help: "They'll get a link to set their own password. It works once and expires in 72 hours.",
    }),
  ),
  role: roleField,
});

export const userEditSchema = z.object({
  name: nameField,
  role: roleField,
  active: z.boolean().meta(
    m("Active", {
      help: "Turning this off signs them out everywhere and blocks sign-in. Their history stays.",
    }),
  ),
});
