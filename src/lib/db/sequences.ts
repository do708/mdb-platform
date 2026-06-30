import { prisma } from "./prisma";

/**
 * Atomically increments and returns the next sequence number
 * for a given prefix (e.g. "AX-WB" → "AX-WB-000015")
 */
export async function getNextOrderNumber(prefix: string): Promise<string> {
  const sequence = await prisma.sequence.upsert({
    where: { prefix },
    update: { current: { increment: 1 } },
    create: { prefix, current: 1, padLength: 6 },
  });

  const padded = String(sequence.current).padStart(sequence.padLength, "0");
  return `${prefix}-${padded}`;
}

export async function getWorkOrderNumber(customerCode: string): Promise<string> {
  return getNextOrderNumber(`${customerCode}-WB`);
}

export async function getPackingSlipNumber(customerCode: string): Promise<string> {
  return getNextOrderNumber(`${customerCode}-PAK`);
}

export async function getIntakeNumber(): Promise<string> {
  return getNextOrderNumber("INT");
}

export async function getInspectionNumber(): Promise<string> {
  return getNextOrderNumber("INS");
}

export async function getExpenseNumber(): Promise<string> {
  return getNextOrderNumber("EXP");
}

export async function getLeaveNumber(): Promise<string> {
  return getNextOrderNumber("LVR");
}
