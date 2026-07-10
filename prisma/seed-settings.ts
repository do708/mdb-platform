import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type SettingSeed = {
  key: string;
  value: string;
  type: "string" | "number" | "boolean" | "json";
  group: string;
  label: string;
};

const SETTINGS: SettingSeed[] = [
  // ============================================================
  // GENERAL
  // ============================================================

  {
    key: "app.name",
    value: "MDB Platform",
    type: "string",
    group: "general",
    label: "Applicatienaam",
  },

  {
    key: "app.company",
    value: "MDB Networks",
    type: "string",
    group: "general",
    label: "Bedrijfsnaam",
  },

  {
    key: "app.version",
    value: "2.0.0",
    type: "string",
    group: "general",
    label: "Versie",
  },

  {
    key: "app.language",
    value: "nl",
    type: "string",
    group: "general",
    label: "Standaard taal",
  },

  {
    key: "app.timezone",
    value: "Europe/Amsterdam",
    type: "string",
    group: "general",
    label: "Tijdzone",
  },

  {
    key: "app.currency",
    value: "EUR",
    type: "string",
    group: "general",
    label: "Valuta",
  },

  // ============================================================
  // WORKORDERS
  // ============================================================

  {
    key: "workorders.autoSave",
    value: "30",
    type: "number",
    group: "workorders",
    label: "Autosave seconden",
  },

  {
    key: "workorders.defaultStatus",
    value: "Nieuw",
    type: "string",
    group: "workorders",
    label: "Standaard status",
  },

  {
    key: "workorders.signatureRequired",
    value: "true",
    type: "boolean",
    group: "workorders",
    label: "Handtekening verplicht",
  },

  {
    key: "workorders.photosRequired",
    value: "false",
    type: "boolean",
    group: "workorders",
    label: "Foto verplicht",
  },

  {
    key: "workorders.hardwareRequired",
    value: "true",
    type: "boolean",
    group: "workorders",
    label: "Hardware verplicht",
  },

  {
    key: "workorders.materialsRequired",
    value: "true",
    type: "boolean",
    group: "workorders",
    label: "Materialen verplicht",
  },

  // ============================================================
  // PDF
  // ============================================================

  {
    key: "pdf.paperSize",
    value: "A4",
    type: "string",
    group: "pdf",
    label: "Papierformaat",
  },

  {
    key: "pdf.orientation",
    value: "portrait",
    type: "string",
    group: "pdf",
    label: "Oriëntatie",
  },

  {
    key: "pdf.logo",
    value: "true",
    type: "boolean",
    group: "pdf",
    label: "Logo tonen",
  },

  {
    key: "pdf.qrcode",
    value: "true",
    type: "boolean",
    group: "pdf",
    label: "QR-code tonen",
  },

  {
    key: "pdf.footer",
    value: "MDB Networks",
    type: "string",
    group: "pdf",
    label: "Footer",
  },

  // ============================================================
  // EMAIL
  // ============================================================

  {
    key: "mail.enabled",
    value: "true",
    type: "boolean",
    group: "mail",
    label: "Email actief",
  },

  {
    key: "mail.fromName",
    value: "MDB Networks",
    type: "string",
    group: "mail",
    label: "Afzender naam",
  },

  {
    key: "mail.replyTo",
    value: "projects@mdb-networks.nl",
    type: "string",
    group: "mail",
    label: "Reply To",
  },

  // ============================================================
  // UPLOADS
  // ============================================================

  {
    key: "uploads.maxSize",
    value: "25",
    type: "number",
    group: "uploads",
    label: "Max bestand MB",
  },

  {
    key: "uploads.images",
    value: "true",
    type: "boolean",
    group: "uploads",
    label: "Afbeeldingen toegestaan",
  },

  {
    key: "uploads.documents",
    value: "true",
    type: "boolean",
    group: "uploads",
    label: "Documenten toegestaan",
  },

  // ============================================================
  // BACKUP
  // ============================================================

  {
    key: "backup.enabled",
    value: "true",
    type: "boolean",
    group: "backup",
    label: "Backups actief",
  },

  {
    key: "backup.retention",
    value: "30",
    type: "number",
    group: "backup",
    label: "Bewaartermijn",
  },
];

async function seedSetting(setting: SettingSeed) {
  await prisma.setting.upsert({
    where: {
      key: setting.key,
    },
        update: {
      value: setting.value,
      type: setting.type,
      group: setting.group,
      label: setting.label,
    },

    create: {
      key: setting.key,
      value: setting.value,
      type: setting.type,
      group: setting.group,
      label: setting.label,
    },
  });

  console.log(`⚙️ ${setting.key}`);
}

export async function seedSettings() {
  console.log("");
  console.log("══════════════════════════════════════");
  console.log("⚙️ Seeding Settings");
  console.log("══════════════════════════════════════");

  let created = 0;
  let updated = 0;

  for (const setting of SETTINGS) {
    const exists = await prisma.setting.findUnique({
      where: {
        key: setting.key,
      },
    });

    if (exists) {
      updated++;
    } else {
      created++;
    }

    await seedSetting(setting);
  }

  console.log("");
  console.log("══════════════════════════════════════");
  console.log("📊 Settings Samenvatting");
  console.log("══════════════════════════════════════");

  console.log(`Nieuwe instellingen : ${created}`);
  console.log(`Bijgewerkt          : ${updated}`);
  console.log(`Totaal              : ${SETTINGS.length}`);

  console.log("");
  console.log("✅ Settings succesvol gesynchroniseerd.");
}

async function main() {
  try {
    await seedSettings();
  } catch (error) {
    console.error("");
    console.error("❌ Fout tijdens settings seed");
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}