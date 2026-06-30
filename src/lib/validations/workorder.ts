import { z } from "zod";

export const workOrderHoursSchema = z.object({
  date: z.string().min(1, "Datum is verplicht"),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  hoursWorked: z.number().min(0).max(24),
  travelTime: z.number().min(0).default(0),
  kilometers: z.number().min(0).default(0),
  hotel: z.boolean().default(false),
  hotelCost: z.number().min(0).optional(),
  betaaldParkeren: z.boolean().default(false),
  parkerenBedrag: z.number().min(0).optional(),
  notes: z.string().optional(),
  engineerId: z.string().optional(),
});

export const workOrderHardwareSchema = z.object({
  name: z.string().min(1, "Naam is verplicht"),
  brand: z.string().optional(),
  model: z.string().optional(),
  serialNumber: z.string().optional(),
  quantity: z.number().min(1).default(1),
  location: z.string().optional(),
  notes: z.string().optional(),
  isInstalled: z.boolean().default(false),
  isReplaced: z.boolean().default(false),
  warrantyExpiry: z.string().optional(),
});

export const workOrderMaterialSchema = z.object({
  name: z.string().min(1, "Naam is verplicht"),
  articleCode: z.string().optional(),
  quantity: z.number().min(0),
  unit: z.string().default("pcs"),
  notes: z.string().optional(),
  fromStock: z.boolean().default(true),
});

export const createWorkOrderSchema = z.object({
  customerId: z.string().min(1, "Klant is verplicht"),
  projectName: z.string().min(1, "Projectnaam is verplicht"),
  projectLocation: z.string().optional(),
  projectAddress: z.string().optional(),
  projectCity: z.string().optional(),
  description: z.string().optional(),
  scheduledDate: z.string().optional(),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  engineerIds: z.array(z.string()).min(1, "Minimaal één monteur is verplicht"),
  formData: z.record(z.unknown()).default({}),
  hours: z.array(workOrderHoursSchema).default([]),
  hardware: z.array(workOrderHardwareSchema).default([]),
  materials: z.array(workOrderMaterialSchema).default([]),
  hasExtraWork: z.boolean().default(false),
  extraWorkDescription: z.string().optional(),
  clientSignature: z.string().optional(),
  engineerSignature: z.string().optional(),
});

export const updateWorkOrderSchema = createWorkOrderSchema.partial().extend({
  status: z
    .enum([
      "DRAFT",
      "SUBMITTED",
      "SCHEDULED",
      "IN_PROGRESS",
      "COMPLETED",
      "APPROVED",
      "INVOICED",
      "CANCELLED",
    ])
    .optional(),
});

export type CreateWorkOrderInput = z.infer<typeof createWorkOrderSchema>;
export type UpdateWorkOrderInput = z.infer<typeof updateWorkOrderSchema>;
export type WorkOrderHoursInput = z.infer<typeof workOrderHoursSchema>;
export type WorkOrderHardwareInput = z.infer<typeof workOrderHardwareSchema>;
export type WorkOrderMaterialInput = z.infer<typeof workOrderMaterialSchema>;
