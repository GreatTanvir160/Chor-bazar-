import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { ShoppingBag, Key, Package, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import OrdersListClient from "../orders/OrdersListClient";

export const dynamic = "force-dynamic";

export default async function CustomerProductsPage() {
  const user = await requireAuth("/dashboard/products");

  let customer = await prisma.storeCustomer.findUnique({
    where: { userId: user.id },
  });

  if (!customer) {
    customer = await prisma.storeCustomer.findFirst({
      where: { email: user.email },
    });
  }

  const orders = customer
    ? await prisma.storeOrder.findMany({
        where: {
          customerId: customer.id,
          status: "COMPLETED",
        },
        include: {
          items: true,
          payments: { orderBy: { createdAt: "desc" }, take: 1 },
          invoice: true,
        },
        orderBy: { createdAt: "desc" },
      })
    : [];

  const serializedOrders = orders.map((order) => ({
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
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <span>Digital Products & Licenses</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
            {orders.length} Completed Orders
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Access your delivered digital assets, accounts, passwords, and license activations.
        </p>
      </div>

      <OrdersListClient
        orders={serializedOrders}
        customerEmail={customer?.email || user.email}
        customerName={customer?.name || user.name}
        customerXp={customer?.xp || 0}
        customerLevel={customer?.level || 0}
      />
    </div>
  );
}
