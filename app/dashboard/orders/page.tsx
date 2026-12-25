import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import OrdersListClient, { SerializedOrder } from "./OrdersListClient";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const user = await requireAuth("/dashboard/orders");

  // 1. Resolve StoreCustomer for this user
  let customer = await prisma.storeCustomer.findUnique({
    where: { userId: user.id },
  });

  if (!customer) {
    customer = await prisma.storeCustomer.findFirst({
      where: { email: user.email },
    });
    if (customer && !customer.userId) {
      await prisma.storeCustomer.update({
        where: { id: customer.id },
        data: { userId: user.id },
      });
    }
  }

  // If still no customer record, create an initial one
  if (!customer) {
    customer = await prisma.storeCustomer.create({
      data: {
        userId: user.id,
        name: user.name,
        email: user.email,
        xp: 0,
        level: 0,
      },
    });
  }

  // 2. Query all customer orders
  const orders = await prisma.storeOrder.findMany({
    where: { customerId: customer.id },
    include: {
      items: true,
      payments: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      invoice: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // 3. Serialize orders for client consumption
  const serializedOrders: SerializedOrder[] = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    invoiceId: order.invoiceId,
    status: order.status,
    subtotal: order.subtotal,
    discount: order.discount,
    tax: order.tax,
    fees: order.fees,
    total: order.total,
    currency: order.currency,
    createdAt: order.createdAt.toISOString(),
    invoiceAccessToken: order.invoice?.accessToken ?? null,
    paymentMethod: order.payments[0]?.method ?? null,
    items: order.items.map((it) => ({
      id: it.id,
      productId: it.productId,
      productName: it.productName,
      variantName: it.variantName,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      lineTotal: it.lineTotal,
      deliverables: it.deliverables,
    })),
  }));

  return (
    <OrdersListClient
      orders={serializedOrders}
      customerEmail={customer.email}
      customerName={customer.name}
      customerXp={customer.xp}
      customerLevel={customer.level}
    />
  );
}
