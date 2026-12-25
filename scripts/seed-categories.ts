import { prisma } from "../lib/prisma";

const ALL_CATEGORIES = [
  {
    name: "Accounts",
    slug: "accounts",
    color: "#94a3b8",
  },
  {
    name: "Streaming",
    slug: "streaming",
    color: "#ef4444",
  },
  {
    name: "Music",
    slug: "music",
    color: "#22c55e",
  },
  {
    name: "AI Systems",
    slug: "ai",
    color: "#14b8a6",
  },
  {
    name: "Software & Tools",
    slug: "software",
    color: "#38bdf8",
  },
  {
    name: "VPN & Privacy",
    slug: "vpn",
    color: "#6366f1",
  },
  {
    name: "Cheats & Tools",
    slug: "cheats",
    color: "#ea580c",
  },
  {
    name: "Gaming & Keys",
    slug: "gaming",
    color: "#a855f7",
  },
  {
    name: "Social Boost",
    slug: "social",
    color: "#ec4899",
  },
  {
    name: "Sports & OTT",
    slug: "sports",
    color: "#eab308",
  },
];

async function seedCategories() {
  console.log("Seeding / Ensuring all 10 categories in DB...");

  for (const cat of ALL_CATEGORIES) {
    let attempts = 0;
    let success = false;
    while (attempts < 5 && !success) {
      try {
        attempts++;
        const existing = await prisma.category.findUnique({
          where: { slug: cat.slug },
        });

        if (!existing) {
          const created = await prisma.category.create({
            data: cat,
          });
          console.log(`+ Created category: ${created.name} (${created.slug})`);
        } else {
          await prisma.category.update({
            where: { slug: cat.slug },
            data: { name: cat.name, color: cat.color },
          });
          console.log(`✔ Verified/Updated category: ${cat.name} (${cat.slug})`);
        }
        success = true;
      } catch (err: any) {
        console.warn(`Attempt ${attempts} failed for ${cat.name}: ${err.message}. Retrying in 2s...`);
        if (attempts >= 5) throw err;
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }

  const all = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });
  console.log(`Total categories in DB now: ${all.length}`);
}

seedCategories()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
