import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/* ============================================================
 * USER DEFINITIONS
 * ============================================================
 */

type UserSeed = {
  name: string;
  email: string;
  password: string;
  role: "ROLE_ADMIN" | "ROLE_OFFICE" | "ROLE_ENGINEER";
  jobTitle: string;
  department: string;
  phone?: string;
};

const USERS: UserSeed[] = [
  {
    name: "MDB Administrator",
    email: "admin@mdb-networks.nl",
    password: "MDB1322BJ",
    role: "ROLE_ADMIN",
    jobTitle: "Administrator",
    department: "Management",
  },

  {
    name: "MDB Projects",
    email: "projects@mdb-networks.nl",
    password: "MDB1322BJ",
    role: "ROLE_ADMIN",
    jobTitle: "Administrator",
    department: "Management",
  },

  {
    name: "Dominic de Beer",
    email: "do@mdb-networks.nl",
    password: "Do250988",
    role: "ROLE_ENGINEER",
    jobTitle: "Field Engineer",
    department: "Engineering",
  },

  {
    name: "Michel de Beer",
    email: "michel@mdb-networks.nl",
    password: "Mic7415DB",
    role: "ROLE_ENGINEER",
    jobTitle: "Field Engineer",
    department: "Engineering",
  },

  {
    name: "Jordy de Beer",
    email: "jordy@mdb-networks.nl",
    password: "Jor4839MB",
    role: "ROLE_ENGINEER",
    jobTitle: "Field Engineer",
    department: "Engineering",
  },

  {
    name: "Johan Regterink",
    email: "johan@mdb-networks.nl",
    password: "Jr6207RT",
    role: "ROLE_ENGINEER",
    jobTitle: "Field Engineer",
    department: "Engineering",
  },

  {
    name: "Terice Poku",
    email: "terice@mdb-networks.nl",
    password: "Tp9154NX",
    role: "ROLE_ENGINEER",
    jobTitle: "Field Engineer",
    department: "Engineering",
  },

  {
    name: "Danny de Beer",
    email: "danny@mdb-networks.nl",
    password: "Db3581KL",
    role: "ROLE_ENGINEER",
    jobTitle: "Field Engineer",
    department: "Engineering",
  },

  {
    name: "Linda Regterink",
    email: "linda@mdb-networks.nl",
    password: "Lr5768QW",
    role: "ROLE_OFFICE",
    jobTitle: "Office Manager",
    department: "Office",
  },

  {
    name: "Annette de Beer",
    email: "annette@mdb-networks.nl",
    password: "An8042PX",
    role: "ROLE_OFFICE",
    jobTitle: "Office",
    department: "Office",
  },
];

/* ============================================================
 * HELPERS
 * ============================================================
 */

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

async function getRoleId(roleName: string): Promise<string> {
  const role = await prisma.role.findUnique({
    where: {
      name: roleName,
    },
  });

  if (!role) {
    throw new Error(`Role '${roleName}' bestaat niet.`);
  }

  return role.id;
}

async function createOrUpdateUser(user: UserSeed) {
  const password = await hashPassword(user.password);

  const createdUser = await prisma.user.upsert({
    where: {
      email: user.email,
    },
    update: {
      name: user.name,
      password,
      phone: user.phone,
      department: user.department,
      jobTitle: user.jobTitle,
      isActive: true,
    },
    create: {
      email: user.email,
      name: user.name,
      password,
      phone: user.phone,
      department: user.department,
      jobTitle: user.jobTitle,
      isActive: true,
    },
  });

  const roleId = await getRoleId(user.role);

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: createdUser.id,
        roleId,
      },
    },
    update: {},
    create: {
      userId: createdUser.id,
      roleId,
    },
  });

  console.log(`✅ ${user.name} (${user.role})`);
}

/* ============================================================
 * MAIN
 * ============================================================
 */

export async function seedUsers() {
  console.log("");
  console.log("══════════════════════════════════════");
  console.log("👥 Seeding Users");
  console.log("══════════════════════════════════════");
    let created = 0;
  let updated = 0;

  for (const user of USERS) {
    const existing = await prisma.user.findUnique({
      where: {
        email: user.email,
      },
    });

    if (existing) {
      updated++;
    } else {
      created++;
    }

    await createOrUpdateUser(user);
  }

  console.log("");
  console.log("══════════════════════════════════════");
  console.log("📊 User Seed Samenvatting");
  console.log("══════════════════════════════════════");
  console.log(`Nieuwe gebruikers : ${created}`);
  console.log(`Bijgewerkt         : ${updated}`);
  console.log(`Totaal             : ${USERS.length}`);

  console.log("");
  console.log("══════════════════════════════════════");
  console.log("🔐 Login Accounts");
  console.log("══════════════════════════════════════");

  for (const user of USERS) {
    console.log(
      `${user.role.padEnd(15)} | ${user.email.padEnd(35)} | ${user.password}`
    );
  }

  console.log("");
  console.log("✅ Users succesvol gesynchroniseerd.");
}

/* ============================================================
 * STANDALONE EXECUTION
 * ============================================================
 */

async function main() {
  try {
    await seedUsers();

    console.log("");
    console.log("🎉 User seed voltooid.");
  } catch (error) {
    console.error("");
    console.error("❌ Fout tijdens user seed");
    console.error(error);

    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}