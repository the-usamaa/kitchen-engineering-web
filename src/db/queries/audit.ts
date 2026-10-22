import type { AuditAction } from "@/config/constants";
import { db } from "@/db/client";
import { auditLog } from "@/db/schema";

export async function recordAudit(entry: {
  userId: number | null;
  action: AuditAction;
  entity: string;
  entityId?: string | number | null;
  diff?: Record<string, unknown> | null;
}) {
  await db.insert(auditLog).values({
    ...entry,
    entityId: entry.entityId == null ? null : String(entry.entityId),
  });
}
