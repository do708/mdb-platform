import { prisma } from "./prisma";

interface AuditParams {
  userId?: string;
  action: string;
  entityType: string;
  entityId: string;
  description?: string;
  oldData?: Record<string, unknown>;
  newData?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  workOrderId?: string;
  packingSlipId?: string;
  intakeFormId?: string;
  inspectionId?: string;
  expenseId?: string;
  leaveId?: string;
}

export async function createAuditLog(params: AuditParams): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        description: params.description,
        oldData: params.oldData,
        newData: params.newData,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        workOrderId: params.workOrderId,
        packingSlipId: params.packingSlipId,
        intakeFormId: params.intakeFormId,
        inspectionId: params.inspectionId,
        expenseId: params.expenseId,
        leaveId: params.leaveId,
      },
    });
  } catch (error) {
    // Don't let audit failures break the main operation
    console.error("Audit log failed:", error);
  }
}

export function extractChanges(
  oldData: Record<string, unknown>,
  newData: Record<string, unknown>
): { field: string; from: unknown; to: unknown }[] {
  const changes: { field: string; from: unknown; to: unknown }[] = [];

  const allKeys = new Set([...Object.keys(oldData), ...Object.keys(newData)]);

  for (const key of allKeys) {
    if (JSON.stringify(oldData[key]) !== JSON.stringify(newData[key])) {
      changes.push({ field: key, from: oldData[key], to: newData[key] });
    }
  }

  return changes;
}
