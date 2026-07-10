import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type SequenceSeed = {
  prefix: string;
  current: number;
  padLength: number;
};

const SEQUENCES: SequenceSeed[] = [
  // ============================================================
  // MDB NETWORKS
  // ============================================================

  {
    prefix: "MDB-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "MDB-PAK",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "MDB-OFF",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "MDB-INV",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // M-CUBE
  // ============================================================

  {
    prefix: "MC-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "MC-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // AXIANS
  // ============================================================

  {
    prefix: "AX-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "AX-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // FIRST IMPRESSION
  // ============================================================

  {
    prefix: "FI-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "FI-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // VIEWIE
  // ============================================================

  {
    prefix: "VM-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "VM-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // DISPLAY4ALL
  // ============================================================

  {
    prefix: "DA-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "DA-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // NDI
  // ============================================================

  {
    prefix: "ND-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "ND-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // IP CARE
  // ============================================================

  {
    prefix: "IC-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "IC-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // HOFCON
  // ============================================================

  {
    prefix: "HF-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "HF-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // VIRUPA
  // ============================================================

  {
    prefix: "VP-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "VP-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // MERIT MEDIA
  // ============================================================

  {
    prefix: "MM-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "MM-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // SCREENLINK
  // ============================================================

  {
    prefix: "SL-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "SL-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // MARKETING IN BEELD
  // ============================================================

  {
    prefix: "MB-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "MB-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // COMSYSCO
  // ============================================================

  {
    prefix: "CS-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "CS-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // HQ HEALTHCARE
  // ============================================================

  {
    prefix: "HQ-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "HQ-PAK",
    current: 0,
    padLength: 6,
  },

  // ============================================================
  // EVALUE8
  // ============================================================

  {
    prefix: "EV-WB",
    current: 0,
    padLength: 6,
  },

  {
    prefix: "EV-PAK",
    current: 0,
    padLength: 6,
  },
];

async function seedSequence(sequence: SequenceSeed) {
  await prisma.sequence.upsert({
    where: {
      prefix: sequence.prefix,
    },
        update: {
      current: sequence.current,
      padLength: sequence.padLength,
    },

    create: {
      prefix: sequence.prefix,
      current: sequence.current,
      padLength: sequence.padLength,
    },
  });

  console.log(`🔢 ${sequence.prefix}`);
}

export async function seedSequences() {
  console.log("");
  console.log("══════════════════════════════════════");
  console.log("🔢 Seeding Sequences");
  console.log("══════════════════════════════════════");

  let created = 0;
  let updated = 0;

  for (const sequence of SEQUENCES) {
    const exists = await prisma.sequence.findUnique({
      where: {
        prefix: sequence.prefix,
      },
    });

    if (exists) {
      updated++;
    } else {
      created++;
    }

    await seedSequence(sequence);
  }

  console.log("");
  console.log("══════════════════════════════════════");
  console.log("📊 Sequence Samenvatting");
  console.log("══════════════════════════════════════");

  console.log(`Nieuwe reeksen : ${created}`);
  console.log(`Bijgewerkt     : ${updated}`);
  console.log(`Totaal         : ${SEQUENCES.length}`);

  console.log("");
  console.log("✅ Sequences succesvol gesynchroniseerd.");
}

async function main() {
  try {
    await seedSequences();
  } catch (error) {
    console.error("");
    console.error("❌ Fout tijdens sequence seed");
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}