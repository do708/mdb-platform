import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function seedDemo() {
  console.log("");
  console.log("══════════════════════════════════════");
  console.log("📦 Seeding Demo Data");
  console.log("══════════════════════════════════════");

  const customer = await prisma.customer.findUnique({
    where: {
      code: "MDB",
    },
  });

  if (!customer) {
    throw new Error("MDB Networks customer niet gevonden.");
  }

  const engineer = await prisma.user.findUnique({
    where: {
      email: "do@mdb-networks.nl",
    },
  });

  if (!engineer) {
    throw new Error("Engineer account niet gevonden.");
  }

  const admin = await prisma.user.findUnique({
    where: {
      email: "projects@mdb-networks.nl",
    },
  });

  if (!admin) {
    throw new Error("Administrator account niet gevonden.");
  }

  // ============================================================
  // DEMO WERKBON
  // ============================================================

  const workOrder = await prisma.workOrder.upsert({
    where: {
      orderNumber: "MDB-WB-000001",
    },

    update: {},

    create: {
      orderNumber: "MDB-WB-000001",

      customerId: customer.id,

      createdById: admin.id,

      projectName: 'Installatie Philips 86" Display',

      description:
        "Plaatsen van Philips 86 inch scherm inclusief wandbeugel, bekabeling en configuratie.",

      projectLocation: "Hoofdkantoor Eindhoven",
      projectCity: "Eindhoven",

      contactName: "Jan Jansen",

      contactPhone: "040-1234567",

      scheduledDate: new Date(),

      priority: "HIGH",

      status: "SCHEDULED",
    },
  });

  console.log("✅ Demo werkbon");

  // ============================================================
  // ENGINEER
  // ============================================================

  await prisma.workOrderEngineer.upsert({
    where: {
      workOrderId_userId: {
        workOrderId: workOrder.id,
        userId: engineer.id,
      },
    },

    update: {},

    create: {
      workOrderId: workOrder.id,
      userId: engineer.id,
      isPrimary: true,
    },
  });

  console.log("✅ Engineer gekoppeld");

  // ============================================================
  // DEMO TAAK
  // ============================================================

  await prisma.task.upsert({
    where: {
      id: "demo-installatie",
    },

    update: {},

    create: {
      id: "demo-installatie",

      title: "Controle installatie",

      description:
        "Controleer de volledige installatie voordat deze wordt opgeleverd.",

      createdById: admin.id,

      assignedToId: engineer.id,

      workOrderId: workOrder.id,

      priority: "HIGH",

      status: "TODO",
    },
  });

  console.log("✅ Demo taak");

  // ============================================================
  // DEMO NOTITIE
  // ============================================================

  await prisma.internalNote.create({
    data: {
      title: "Voorbereiding installatie",

      content:
        "Alle materialen zijn gecontroleerd en klaar voor transport. Monteur dient vooraf contact op te nemen met de klant.",

      createdById: admin.id,

      workOrderId: workOrder.id,
    },
  });

  console.log("✅ Demo notitie");

  // ============================================================
  // DEMO ONKOSTEN
  // ============================================================

  await prisma.expenseClaim.create({
    data: {
      claimNumber: "MDB-EXP-000001",

      createdById: engineer.id,

      description: "Brandstof en parkeerkosten",

      totalAmount: 34.95,

      status: "SUBMITTED",

      claimDate: new Date(),
    },
  });

  console.log("✅ Demo onkosten");

  // ============================================================
  // DEMO VERLOF
  // ============================================================

  await prisma.leaveRequest.create({
    data: {
      requestNumber: "MDB-VRF-000001",

      createdById: engineer.id,

      approvedById: admin.id,

      leaveType: "Vacation",

      startDate: new Date(),

      endDate: new Date(),

      totalDays: 1,

      reason: "Voorbeeld verlofaanvraag",

      status: "APPROVED",
    },
  });

  console.log("✅ Demo verlof");

  // ============================================================
  // DEMO AUDIT LOG
  // ============================================================

  await prisma.auditLog.create({
    data: {
      userId: admin.id,

      action: "SEED_DATABASE",

      entityType: "System",

      entityId: workOrder.id,

      workOrderId: workOrder.id,

      newData: {
        message: "Initiële demo database aangemaakt.",
      },
    },
  });

  console.log("✅ Audit log");

  // ============================================================
  // KLAAR
  // ============================================================

  console.log("");
  console.log("══════════════════════════════════════");
  console.log("📊 Demo Data");
  console.log("══════════════════════════════════════");

  console.log("✔ Demo werkbon");
  console.log("✔ Engineer gekoppeld");
  console.log("✔ Demo taak");
  console.log("✔ Demo notitie");
  console.log("✔ Demo onkosten");
  console.log("✔ Demo verlof");
  console.log("✔ Audit log");

  console.log("");
  console.log("🎉 Demo database succesvol gevuld.");
}

async function main() {
  try {
    await seedDemo();
  } catch (error) {
    console.error("");
    console.error("❌ Demo seed mislukt");
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}