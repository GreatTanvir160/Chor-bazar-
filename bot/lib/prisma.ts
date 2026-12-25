import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  botPrisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.botPrisma ??
  new PrismaClient({
    log: ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.botPrisma = prisma;
}

export default prisma;
