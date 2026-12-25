import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const args = process.argv.slice(2);
  const name = args[0] || "Hasib";
  const email = (args[1] || "hasibranhan2122@gmail.com").toLowerCase().trim();
  const password = args[2] || "SolarAdmin2026!";

  console.log("==========================================");
  console.log("🛠️  CHOR BAZARPLACE - ADMIN INITIALIZER");
  console.log("==========================================");
  console.log(`Setting up administrator: ${email}`);

  const passwordHash = await bcrypt.hash(password, 12);

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    const updated = await prisma.user.update({
      where: { email },
      data: {
        role: "ADMIN",
        status: "ACTIVE",
        emailVerified: true,
        passwordHash,
      },
    });
    console.log(`✅ Existing user updated to ADMIN: ${updated.email}`);
  } else {
    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
        emailVerified: true,
      },
    });
    console.log(`✅ Created new ADMIN user: ${created.email}`);
  }

  console.log(`🔑 Login Email: ${email}`);
  console.log(`🔑 Password: ${password}`);
  console.log("==========================================");
}

main()
  .catch((e) => {
    console.error("❌ Failed to create admin:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
