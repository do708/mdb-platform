import { z } from "zod";

// ============================================================
// PACKING SLIP
// ============================================================

export const packingSlipItemSchema = z.object({
  name: z.string().min(1, "Naam is verplicht"),
  articleCode: z.string().optional(),
  quantity: z.number().min(0, "Aantal moet 0 of groter zijn"),
  unit: z.string().default("pcs"),
  serialNumber: z.string().optional(),
  notes: z.string().optional(),
  sortOrder: z.number().default(0),
});

export const createPackingSlipSchema = z.object({
  customerId: z.string().min(1, "Klant is verplicht"),
  projectName: z.string().min(1, "Projectnaam is verplicht"),
  projectNumber: z.string().optional(),
  deliveryDate: z.string().optional(),
  deliveryAddress: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(packingSlipItemSchema).default([]),
});

export const updatePackingSlipSchema = createPackingSlipSchema.partial().extend({
  status: z
    .enum(["DRAFT", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"])
    .optional(),
});

export type CreatePackingSlipInput = z.infer<typeof createPackingSlipSchema>;
export type UpdatePackingSlipInput = z.infer<typeof updatePackingSlipSchema>;
export type PackingSlipItemInput = z.infer<typeof packingSlipItemSchema>;

// ============================================================
// INTAKE FORM
// ============================================================

export const createIntakeFormSchema = z.object({
  formType: z.string().min(1, "Formuliertype is verplicht"),
  siteName: z.string().min(1, "Locatienaam is verplicht"),
  siteAddress: z.string().optional(),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
  notes: z.string().optional(),
  formData: z.record(z.unknown()).default({}),
});

export const updateIntakeFormSchema = createIntakeFormSchema.partial().extend({
  status: z
    .enum(["DRAFT", "IN_PROGRESS", "COMPLETED", "APPROVED", "ARCHIVED"])
    .optional(),
  completedAt: z.string().optional(),
  signature: z.string().optional(),
});

export type CreateIntakeFormInput = z.infer<typeof createIntakeFormSchema>;
export type UpdateIntakeFormInput = z.infer<typeof updateIntakeFormSchema>;

// ============================================================
// WORKPLACE INSPECTION
// ============================================================

export const createInspectionSchema = z.object({
  location: z.string().min(1, "Locatie is verplicht"),
  department: z.string().optional(),
  inspectorName: z.string().optional(),
  inspectionDate: z.string().optional(),
  riskLevel: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("LOW"),
  formData: z.record(z.unknown()).default({}),
  findings: z.string().optional(),
  actions: z.string().optional(),
});

export const updateInspectionSchema = createInspectionSchema.partial().extend({
  status: z
    .enum(["DRAFT", "IN_PROGRESS", "COMPLETED", "APPROVED", "ARCHIVED"])
    .optional(),
  completedAt: z.string().optional(),
  signature: z.string().optional(),
});

export type CreateInspectionInput = z.infer<typeof createInspectionSchema>;
export type UpdateInspectionInput = z.infer<typeof updateInspectionSchema>;

// ============================================================
// EXPENSE CLAIM
// ============================================================

export const expenseItemSchema = z.object({
  category: z.string().min(1, "Categorie is verplicht"),
  description: z.string().min(1, "Omschrijving is verplicht"),
  amount: z.number().min(0.01, "Bedrag moet groter zijn dan 0"),
  date: z.string().min(1, "Datum is verplicht"),
  notes: z.string().optional(),
});

export const createExpenseClaimSchema = z.object({
  description: z.string().min(1, "Omschrijving is verplicht"),
  claimDate: z.string().min(1, "Datum is verplicht"),
  currency: z.string().default("EUR"),
  notes: z.string().optional(),
  items: z
    .array(expenseItemSchema)
    .min(1, "Voeg minimaal één kostenpost toe"),
});

export const updateExpenseClaimSchema = createExpenseClaimSchema
  .partial()
  .extend({
    status: z
      .enum(["DRAFT", "SUBMITTED", "APPROVED", "REJECTED", "PAID"])
      .optional(),
    approvedById: z.string().optional(),
    rejectedReason: z.string().optional(),
  });

export type CreateExpenseClaimInput = z.infer<typeof createExpenseClaimSchema>;
export type UpdateExpenseClaimInput = z.infer<typeof updateExpenseClaimSchema>;
export type ExpenseItemInput = z.infer<typeof expenseItemSchema>;

// ============================================================
// LEAVE REQUEST
// ============================================================

export const createLeaveRequestSchema = z.object({
  leaveType: z.string().min(1, "Type is verplicht"),
  startDate: z.string().min(1, "Startdatum is verplicht"),
  endDate: z.string().min(1, "Einddatum is verplicht"),
  totalDays: z.number().min(0.5),
  reason: z.string().optional(),
});

export const updateLeaveRequestSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "CANCELLED"]),
  rejectedReason: z.string().optional(),
});

export type CreateLeaveRequestInput = z.infer<typeof createLeaveRequestSchema>;
export type UpdateLeaveRequestInput = z.infer<typeof updateLeaveRequestSchema>;

// ============================================================
// TASK
// ============================================================

export const createTaskSchema = z.object({
  title: z.string().min(1, "Titel is verplicht"),
  description: z.string().optional(),
  assignedToId: z.string().optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  dueDate: z.string().optional(),
  workOrderId: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export const updateTaskSchema = createTaskSchema.partial().extend({
  status: z
    .enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE", "CANCELLED"])
    .optional(),
  completedAt: z.string().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

// ============================================================
// INTERNAL NOTE
// ============================================================

export const createNoteSchema = z.object({
  title: z.string().min(1, "Titel is verplicht"),
  content: z.string().min(1, "Inhoud is verplicht"),
  isPinned: z.boolean().default(false),
  isPrivate: z.boolean().default(false),
  workOrderId: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export const updateNoteSchema = createNoteSchema.partial();

export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;

// ============================================================
// USER
// ============================================================

export const createUserSchema = z.object({
  name: z.string().min(2, "Naam moet minimaal 2 tekens bevatten"),
  email: z.string().email("Ongeldig e-mailadres"),
  password: z.string().min(8, "Wachtwoord moet minimaal 8 tekens bevatten"),
  jobTitle: z.string().optional(),
  phone: z.string().optional(),
  department: z.string().optional(),
  roleIds: z.array(z.string()).min(1, "Selecteer minimaal één rol"),
  isActive: z.boolean().default(true),
});

export const updateUserSchema = createUserSchema.partial().extend({
  password: z
    .string()
    .min(8)
    .optional()
    .or(z.literal("")),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
