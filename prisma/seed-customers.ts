import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type CustomerSeed = {
  code: string;
  name: string;
  displayName: string;
  profileType: string;

  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;

  phone?: string;
  email?: string;
  website?: string;

  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;

  colorPrimary?: string;
  colorSecondary?: string;

  requiresSignature?: boolean;
  requiresPhotos?: boolean;
  requiresHardware?: boolean;
  requiresMaterials?: boolean;

  pdfTemplate?: string;
};

const CUSTOMERS: CustomerSeed[] = [
  {
    code: "MDB",
    name: "MDB Networks",
    displayName: "MDB Networks",
    profileType: "MDB Networks",
    website: "https://mdb-networks.nl",
    colorPrimary: "#0057B8",
    colorSecondary: "#FFFFFF",
  },

  {
    code: "MC",
    name: "M-Cube",
    displayName: "M-Cube",
    profileType: "M-Cube",
    website: "https://m-cube.com",
    colorPrimary: "#E30613",
  },

  {
    code: "AX",
    name: "Axians",
    displayName: "Axians",
    profileType: "Axians",
    website: "https://axians.nl",
    colorPrimary: "#8E2EB7",
  },

  {
    code: "FI",
    name: "First Impression",
    displayName: "First Impression",
    profileType: "First Impression",
    website: "https://firstimpression.nl",
    colorPrimary: "#000000",
  },

  {
    code: "VM",
    name: "Viewie Media",
    displayName: "Viewie Media",
    profileType: "Viewie",
  },

  {
    code: "DA",
    name: "Display4All",
    displayName: "Display4All",
    profileType: "Display4All",
  },

  {
    code: "ND",
    name: "NDI ICT Solutions",
    displayName: "NDI ICT Solutions",
    profileType: "NDI ICT Solutions",
  },

  {
    code: "IC",
    name: "IP Care",
    displayName: "IP Care",
    profileType: "IP Care",
  },

  {
    code: "HF",
    name: "Hofcon",
    displayName: "Hofcon",
    profileType: "Hofcon",
  },

  {
    code: "VP",
    name: "Virupa",
    displayName: "Virupa",
    profileType: "Virupa",
  },

  {
    code: "MM",
    name: "Merit Media",
    displayName: "Merit Media",
    profileType: "Merit Media",
  },

  {
    code: "SL",
    name: "Screenlink",
    displayName: "Screenlink",
    profileType: "Screenlink",
  },

  {
    code: "MB",
    name: "Marketing in Beeld",
    displayName: "Marketing in Beeld",
    profileType: "Marketing in Beeld",
  },

  {
    code: "CS",
    name: "Comsysco",
    displayName: "Comsysco",
    profileType: "Comsysco",
  },

  {
    code: "HQ",
    name: "HQ Healthcare",
    displayName: "HQ Healthcare",
    profileType: "HQ Healthcare",
  },

  {
    code: "EV",
    name: "eValue8",
    displayName: "eValue8",
    profileType: "eValue8",
  },
];

const DEFAULT_FORM_SCHEMA = {
  version: 1,
  sections: [
    {
      id: "general",
      title: "Algemeen",
      fields: [
        {
          id: "location",
          type: "text",
          label: "Locatie",
          required: true,
        },
        {
          id: "contact",
          type: "text",
          label: "Contactpersoon",
          required: false,
        },
      ],
    },
    {
      id: "installation",
      title: "Installatie",
      fields: [
        {
          id: "completed",
          type: "checkbox",
          label: "Installatie voltooid",
        },
      ],
    },
  ],
};

async function seedCustomer(customer: CustomerSeed) {
  const createdCustomer = await prisma.customer.upsert({
    where: {
      code: customer.code,
    },
    update: {
      name: customer.name,
      displayName: customer.displayName,
      address: customer.address,
      city: customer.city,
      postalCode: customer.postalCode,
      country: customer.country ?? "NL",
      phone: customer.phone,
      email: customer.email,
      website: customer.website,
      contactName: customer.contactName,
      contactEmail: customer.contactEmail,
      contactPhone: customer.contactPhone,
      isActive: true,
    },
    create: {
      code: customer.code,
      name: customer.name,
      displayName: customer.displayName,
      address: customer.address,
      city: customer.city,
      postalCode: customer.postalCode,
      country: customer.country ?? "NL",
      phone: customer.phone,
      email: customer.email,
      website: customer.website,
      contactName: customer.contactName,
      contactEmail: customer.contactEmail,
      contactPhone: customer.contactPhone,
      isActive: true,
    },
  });
    await prisma.customerProfile.upsert({
    where: {
      customerId: createdCustomer.id,
    },
    update: {
      profileType: customer.profileType,
      formSchema: DEFAULT_FORM_SCHEMA,
      pdfTemplate: customer.pdfTemplate ?? "default",

      colorPrimary: customer.colorPrimary ?? "#1a4fff",
      colorSecondary: customer.colorSecondary ?? "#ffffff",

      requiresSignature: customer.requiresSignature ?? true,
      requiresPhotos: customer.requiresPhotos ?? false,
      requiresHardware: customer.requiresHardware ?? true,
      requiresMaterials: customer.requiresMaterials ?? true,
    },

    create: {
      customerId: createdCustomer.id,

      profileType: customer.profileType,

      formSchema: DEFAULT_FORM_SCHEMA,

      pdfTemplate: customer.pdfTemplate ?? "default",

      colorPrimary: customer.colorPrimary ?? "#1a4fff",
      colorSecondary: customer.colorSecondary ?? "#ffffff",

      requiresSignature: customer.requiresSignature ?? true,
      requiresPhotos: customer.requiresPhotos ?? false,
      requiresHardware: customer.requiresHardware ?? true,
      requiresMaterials: customer.requiresMaterials ?? true,
    },
  });

  console.log(`✅ ${customer.code.padEnd(4)} ${customer.displayName}`);
}

export async function seedCustomers() {
  console.log("");
  console.log("══════════════════════════════════════");
  console.log("🏢 Seeding Customers");
  console.log("══════════════════════════════════════");

  let created = 0;
  let updated = 0;

  for (const customer of CUSTOMERS) {
    const exists = await prisma.customer.findUnique({
      where: {
        code: customer.code,
      },
    });

    if (exists) {
      updated++;
    } else {
      created++;
    }

    await seedCustomer(customer);
  }

  console.log("");
  console.log("══════════════════════════════════════");
  console.log("📊 Customer Samenvatting");
  console.log("══════════════════════════════════════");

  console.log(`Nieuwe klanten : ${created}`);
  console.log(`Bijgewerkt     : ${updated}`);
  console.log(`Totaal         : ${CUSTOMERS.length}`);

  console.log("");
  console.log("🎉 Customers succesvol gesynchroniseerd.");
}

async function main() {
  try {
    await seedCustomers();
  } catch (error) {
    console.error("");
    console.error("❌ Fout tijdens customer seed");
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}