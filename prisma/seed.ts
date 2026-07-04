import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CUSTOMER_PROFILES = [
  { code: "MC",  name: "M-Cube",            displayName: "M-Cube",            profileType: "M-Cube",            formSchema: { sections: [] } },
  { code: "AX",  name: "Axians",            displayName: "Axians",            profileType: "Axians",            formSchema: { sections: [] } },
  { code: "FI",  name: "First Impression",  displayName: "First Impression",  profileType: "First Impression",  formSchema: { sections: [] } },
  { code: "VM",  name: "Viewie Media",      displayName: "Viewie Media",      profileType: "Viewie",            formSchema: { sections: [] } },
  { code: "DA",  name: "Display4All",       displayName: "Display4All",       profileType: "Display4All",       formSchema: { sections: [] } },
  { code: "ND",  name: "NDI ICT Solutions",   displayName: "NDI ICT Solutions",   profileType: "NDI ICT Solutions",   formSchema: { sections: [] } },
  { code: "IC",  name: "IP Care",           displayName: "IP Care",           profileType: "IP Care",           formSchema: { sections: [] } },
  { code: "HF",  name: "Hofcon",            displayName: "Hofcon",            profileType: "Hofcon",            formSchema: { sections: [] } },
  { code: "VP",  name: "Virupa",            displayName: "Virupa",            profileType: "Virupa",            formSchema: { sections: [] } },
  { code: "MM",  name: "Merit Media",       displayName: "Merit Media",       profileType: "Merit Media",       formSchema: { sections: [] } },
  { code: "SL",  name: "Screenlink",        displayName: "Screenlink",        profileType: "Screenlink",        formSchema: { sections: [] } },
  { code: "MB",  name: "Marketing in Beeld",displayName: "Marketing in Beeld",profileType: "Marketing in Beeld",formSchema: { sections: [] } },
  { code: "CS",  name: "Comsysco",          displayName: "Comsysco",          profileType: "Comsysco",          formSchema: { sections: [] } },
  { code: "HQ",  name: "HQ Healthcare",     displayName: "HQ Healthcare",     profileType: "HQ Healthcare",     formSchema: { sections: [] } },
  { code: "EV",  name: "eValue8",            displayName: "eValue8",            profileType: "eValue8",            formSchema: { sections: [] } },
  { code: "MDB", name: "MDB Networks",      displayName: "MDB Networks",      profileType: "MDB Networks",      formSchema: { sections: [] } },
];

const ROLES = [
  { name: "ROLE_ADMIN", displayName: "Administrator", description: "Volledige toegang tot alle modules" },
  { name: "ROLE_OFFICE", displayName: "Office", description: "Toegang tot dashboard, werkbonnen beheer en rapportages" },
  { name: "ROLE_ENGINEER", displayName: "Engineer", description: "Toegang tot eigen werkbonnen en formulieren" },
];

const DEFAULT_SETTINGS = [
  { key: "app.name", value: "MDB Platform", type: "string", group: "general", label: "Applicatienaam" },
  { key: "app.logo", value: "/logo.svg", type: "string", group: "general", label: "Logo pad" },
  { key: "workorder.autosave_interval", value: "30", type: "number", group: "workorders", label: "Autosave interval (seconden)" },
  { key: "workorder.default_currency", value: "EUR", type: "string", group: "workorders", label: "Standaard valuta" },
  { key: "pdf.paper_size", value: "A4", type: "string", group: "pdf", label: "Papierformaat" },
  { key: "pdf.include_logo", value: "true", type: "boolean", group: "pdf", label: "Logo opnemen in PDF" },
  { key: "pdf.include_qr", value: "true", type: "boolean", group: "pdf", label: "QR code opnemen in PDF" },
  { key: "backup.enabled", value: "true", type: "boolean", group: "backup", label: "Automatische backup ingeschakeld" },
  { key: "backup.retention_days", value: "30", type: "number", group: "backup", label: "Backup bewaarperiode (dagen)" },
  { key: "upload.max_size_mb", value: "25", type: "number", group: "uploads", label: "Max uploadgrootte (MB)" },
];

async function main() {
  console.log("🌱 Seeding MDB Platform database...");

  // Create roles
  console.log("Creating roles...");
  for (const role of ROLES) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }

  // Create customers with profiles
  console.log("Creating customers and profiles...");
  for (const profile of CUSTOMER_PROFILES) {
    const customer = await prisma.customer.upsert({
      where: { code: profile.code },
      update: {},
      create: {
        code: profile.code,
        name: profile.name,
        displayName: profile.displayName,
        isActive: true,
      },
    });

    await prisma.customerProfile.upsert({
      where: { customerId: customer.id },
      update: {
        formSchema: profile.formSchema as object,
        profileType: profile.profileType,
      },
      create: {
        customerId: customer.id,
        profileType: profile.profileType,
        formSchema: profile.formSchema as object,
        requiresSignature: true,
        requiresPhotos: false,
        requiresHardware: true,
        requiresMaterials: true,
      },
    });

    // Create sequence for work orders
    await prisma.sequence.upsert({
      where: { prefix: `${profile.code}-WB` },
      update: {},
      create: {
        prefix: `${profile.code}-WB`,
        current: 0,
        padLength: 6,
      },
    });

    // Create sequence for packing slips
    await prisma.sequence.upsert({
      where: { prefix: `${profile.code}-PAK` },
      update: {},
      create: {
        prefix: `${profile.code}-PAK`,
        current: 0,
        padLength: 6,
      },
    });
  }

  // Create admin user
  console.log("Creating admin user...");
  const adminRole = await prisma.role.findUnique({ where: { name: "ROLE_ADMIN" } });
  const hashedPassword = await bcrypt.hash("Admin@MDB2024!", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@mdb-networks.nl" },
    update: {},
    create: {
      email: "admin@mdb-networks.nl",
      name: "MDB Administrator",
      password: hashedPassword,
      jobTitle: "System Administrator",
      isActive: true,
    },
  });

  if (adminRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: adminUser.id, roleId: adminRole.id } },
      update: {},
      create: { userId: adminUser.id, roleId: adminRole.id },
    });
  }

  // Create team members (engineers)
  console.log("Creating team members...");
  const engineerRole = await prisma.role.findUnique({ where: { name: "ROLE_ENGINEER" } });
  const defaultPassword = await bcrypt.hash("MDB@2024!", 12);

  const TEAM_MEMBERS = [
    { name: "Michel de Beer", email: "michel@mdb-networks.nl" },
    { name: "Dominic de Beer", email: "dominic@mdb-networks.nl" },
    { name: "Jordy de Beer", email: "jordy@mdb-networks.nl" },
    { name: "Johan Regterink", email: "johan@mdb-networks.nl" },
    { name: "Terice Poku", email: "terice@mdb-networks.nl" },
    { name: "Linda Regterink", email: "linda@mdb-networks.nl" },
    { name: "Annette de Beer", email: "annette@mdb-networks.nl" },
    { name: "Danny de Beer", email: "danny@mdb-networks.nl" },
  ];

  for (const member of TEAM_MEMBERS) {
    const user = await prisma.user.upsert({
      where: { email: member.email },
      update: { name: member.name },
      create: {
        email: member.email,
        name: member.name,
        password: defaultPassword,
        jobTitle: "Monteur",
        isActive: true,
      },
    });

    if (engineerRole) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: engineerRole.id } },
        update: {},
        create: { userId: user.id, roleId: engineerRole.id },
      });
    }
  }

  // Create office user
  const officeRole = await prisma.role.findUnique({ where: { name: "ROLE_OFFICE" } });
  const officePassword = await bcrypt.hash("Office@MDB2024!", 12);

  const officeUser = await prisma.user.upsert({
    where: { email: "office@mdb-networks.nl" },
    update: {},
    create: {
      email: "office@mdb-networks.nl",
      name: "Office Manager",
      password: officePassword,
      jobTitle: "Office Manager",
      isActive: true,
    },
  });

  if (officeRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: officeUser.id, roleId: officeRole.id } },
      update: {},
      create: { userId: officeUser.id, roleId: officeRole.id },
    });
  }

  // Settings
  console.log("Creating default settings...");
  for (const setting of DEFAULT_SETTINGS) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("✅ Seed complete.");
  console.log("\nDefault accounts:");
  console.log("  Admin:    admin@mdb-networks.nl    / Admin@MDB2024!");
  console.log("  Office:   office@mdb-networks.nl   / Office@MDB2024!");
  console.log("  Engineer: engineer@mdb-networks.nl / Engineer@MDB2024!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
