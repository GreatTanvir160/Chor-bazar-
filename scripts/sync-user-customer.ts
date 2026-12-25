import { prisma } from "../lib/prisma";

async function main() {
  console.log("=== SYNCING STORE CUSTOMER AND USER RECORDS ===");

  // 1. Find user hasibranhan2122@gmail.com (the user logged in on the screenshot)
  const targetUser = await prisma.user.findUnique({
    where: { email: "hasibranhan2122@gmail.com" },
    include: { accounts: true },
  });

  if (!targetUser) {
    console.error("Target user hasibranhan2122@gmail.com not found!");
    return;
  }
  console.log(`Found target user: ${targetUser.name} (${targetUser.email}), ID: ${targetUser.id}`);

  // 2. Check existing StoreCustomer with all past orders
  const existingCustomerWithOrders = await prisma.storeCustomer.findFirst({
    where: {
      orders: { some: {} },
    },
    include: {
      orders: true,
    },
  });

  if (existingCustomerWithOrders) {
    console.log(
      `Found customer with orders: ID=${existingCustomerWithOrders.id}, name=${existingCustomerWithOrders.name}, current userId=${existingCustomerWithOrders.userId}, ordersCount=${existingCustomerWithOrders.orders.length}`
    );

    // Link this customer directly to our target user hasibranhan2122@gmail.com
    await prisma.storeCustomer.update({
      where: { id: existingCustomerWithOrders.id },
      data: {
        userId: targetUser.id,
        email: targetUser.email,
        name: targetUser.name,
      },
    });
    console.log(`Updated StoreCustomer ${existingCustomerWithOrders.id} to userId: ${targetUser.id}`);
  } else {
    // If no customer with orders, upsert one for targetUser
    await prisma.storeCustomer.upsert({
      where: { userId: targetUser.id },
      update: {
        email: targetUser.email,
        name: targetUser.name,
      },
      create: {
        userId: targetUser.id,
        email: targetUser.email,
        name: targetUser.name,
        xp: 0,
        level: 0,
      },
    });
    console.log(`Upserted StoreCustomer for ${targetUser.email}`);
  }

  // 3. Ensure EVERY user in prisma.user has a StoreCustomer
  const allUsers = await prisma.user.findMany();
  for (const u of allUsers) {
    const existing = await prisma.storeCustomer.findUnique({
      where: { userId: u.id },
    });
    if (!existing) {
      // Check if one exists with same email and null userId
      const existingByEmail = await prisma.storeCustomer.findFirst({
        where: { email: u.email, userId: null },
      });
      if (existingByEmail) {
        await prisma.storeCustomer.update({
          where: { id: existingByEmail.id },
          data: { userId: u.id },
        });
        console.log(`Linked existing customer by email to user ${u.email}`);
      } else {
        await prisma.storeCustomer.create({
          data: {
            userId: u.id,
            name: u.name,
            email: u.email,
            xp: 0,
            level: 0,
          },
        });
        console.log(`Created new StoreCustomer for user ${u.email}`);
      }
    }
  }

  // 4. Verify target user customer record
  const verifiedCustomer = await prisma.storeCustomer.findUnique({
    where: { userId: targetUser.id },
    include: {
      orders: {
        include: { items: true },
      },
    },
  });

  console.log("=== VERIFICATION ===");
  console.log({
    userId: targetUser.id,
    userEmail: targetUser.email,
    customerId: verifiedCustomer?.id,
    customerXp: verifiedCustomer?.xp,
    customerLevel: verifiedCustomer?.level,
    ordersCount: verifiedCustomer?.orders.length,
    recentOrderDeliverables: verifiedCustomer?.orders[0]?.items[0]?.deliverables,
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
