import { PrismaClient } from "@prisma/client";

import { seedUsers } from "./seed-users";
import { seedCustomers } from "./seed-customers";
import { seedSettings } from "./seed-settings";
import { seedSequences } from "./seed-sequences";
import { seedDemo } from "./seed-demo";

const prisma = new PrismaClient();

async function main() {
  console.clear();

  console.log("");
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║                  MDB PLATFORM DATABASE                    ║");
  console.log("║                     DATABASE SEEDER                       ║");
  console.log("╚════════════════════════════════════════════════════════════╝");
  console.log("");

  console.log("🚀 Initialiseren...");
  console.log("");

  // ============================================================
  // ROLES
  // ============================================================

  console.log("🔐 Controleren rollen...");

  const roles = [
    {
      name: "ROLE_ADMIN",
      displayName: "Administrator",
      description: "Volledige toegang",
    },
    {
      name: "ROLE_OFFICE",
      displayName: "Office",
      description: "Planning / Office",
    },
    {
      name: "ROLE_ENGINEER",
      displayName: "Engineer",
      description: "Monteur",
    },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: {
        name: role.name,
      },

      update: {
        displayName: role.displayName,
        description: role.description,
      },

      create: role,
    });

    console.log(`✅ ${role.displayName}`);
  }

  console.log("");

  // ============================================================
  // START SEEDERS
  // ============================================================

  await seedCustomers();

  console.log("");

  await seedSequences();

  console.log("");

  await seedSettings();

  console.log("");

  await seedUsers();

  console.log("");

  await seedDemo();

  console.log("");

  // ============================================================
  // EINDE
  // ============================================================

  const users = await prisma.user.count();
  const customers = await prisma.customer.count();
  const rolesCount = await prisma.role.count();
  const settings = await prisma.setting.count();
  const sequences = await prisma.sequence.count();

  console.log("");
  console.log("══════════════════════════════════════════════════════════════");
  console.log("🎉 MDB PLATFORM GEREED");
  console.log("══════════════════════════════════════════════════════════════");
  console.log("");

  console.log(`👥 Gebruikers : ${users}`);
  console.log(`🏢 Klanten    : ${customers}`);
  console.log(`🔐 Rollen     : ${rolesCount}`);
  console.log(`⚙️ Settings   : ${settings}`);
  console.log(`🔢 Sequences  : ${sequences}`);

  console.log("");

  console.log("══════════════════════════════════════════════════════════════");
  console.log("🔑 LOGIN ACCOUNTS");
  console.log("══════════════════════════════════════════════════════════════");
  console.log("");

  console.log("ADMIN");
  console.log("projects@mdb-networks.nl");
  console.log("MDB1322BJ");

  console.log("");

  console.log("ENGINEER");
  console.log("do@mdb-networks.nl");
  console.log("Do250988");

  console.log("");

  console.log("══════════════════════════════════════════════════════════════");
  console.log("✅ Database succesvol gevuld.");
  console.log("══════════════════════════════════════════════════════════════");
  console.log("");
}

main()
  .catch((error) => {
    console.error("");
    console.error("❌ Database seed mislukt");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });