const { PrismaClient } = require('@prisma/client');

async function test(label, url) {
  console.log(`Testing [${label}]...`);
  const p = new PrismaClient({ datasources: { db: { url } } });
  try {
    const res = await p.$queryRawUnsafe('SELECT 1 as connected');
    console.log(`✅ [${label}] CONNECTED successfully!`, res);
    return true;
  } catch (err) {
    console.log(`❌ [${label}] Failed:`, err.message);
    return false;
  } finally {
    await p.$disconnect();
  }
}

async function main() {
  await test("habibi direct 5432 with ??GVJmDnLYx7U&9", "postgresql://postgres.weijsljfckcvuruxzorh:%3F%3FGVJmDnLYx7U%269@aws-0-ap-northeast-2.pooler.supabase.com:5432/postgres");
}

main().catch(console.error);
