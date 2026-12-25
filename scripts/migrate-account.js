const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Checking and updating database schema for Account model...");

  // 1. Alter "User"."passwordHash" to be nullable
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "User" ALTER COLUMN "passwordHash" DROP NOT NULL;
  `);
  console.log('✓ "User"."passwordHash" altered to NULLABLE');

  // 2. Create "Account" table if it does not exist
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Account" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "provider" TEXT NOT NULL,
      "providerAccountId" TEXT NOT NULL,
      "username" TEXT,
      "discriminator" TEXT,
      "email" TEXT,
      "avatar" TEXT,
      "accessToken" TEXT,
      "refreshToken" TEXT,
      "expiresAt" TIMESTAMP(3),
      "scope" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

      CONSTRAINT "Account_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);
  console.log('✓ "Account" table created or verified');

  // 3. Create unique index on provider + providerAccountId
  await prisma.$executeRawUnsafe(`
    CREATE UNIQUE INDEX IF NOT EXISTS "Account_provider_providerAccountId_key" 
    ON "Account"("provider", "providerAccountId");
  `);
  console.log('✓ "Account_provider_providerAccountId_key" unique index created');

  // 4. Create index on userId
  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "Account_userId_idx" 
    ON "Account"("userId");
  `);
  console.log('✓ "Account_userId_idx" index created');

  console.log("Database schema migration completed successfully!");
}

main()
  .catch((e) => {
    console.error("Migration error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
