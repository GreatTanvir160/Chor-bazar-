import { NextResponse } from "next/server";
import { StoreOrderStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { updateStoreOrderStatus } from "@/lib/store-orders";
import { buildCompletedOrderEmail, emailService } from "@/lib/email";

async function requireAdminApi() {
  const user = await getCurrentUser();
  if (!user) return { response: NextResponse.json({ error: "Authentication required" }, { status: 401 }) };
  if (user.role !== "ADMIN") return { response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  return { user };
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;
  const { id } = await context.params;
  const order = await prisma.storeOrder.findFirst({
    where: { OR: [{ id }, { orderNumber: id }, { invoiceId: id }] },
    include: {
      customer: true,
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
      invoice: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json({ order });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const status = String(body?.status ?? "").toUpperCase() as StoreOrderStatus;
  if (!Object.values(StoreOrderStatus).includes(status)) {
    return NextResponse.json({ error: "Invalid order status" }, { status: 400 });
  }

  try {
    const existingOrder = await prisma.storeOrder.findFirst({ where: { OR: [{ id }, { orderNumber: id }, { invoiceId: id }] }, select: { id: true, status: true } });
    const order = await updateStoreOrderStatus(id, status, auth.user.id);
    if (status === StoreOrderStatus.COMPLETED && existingOrder?.status !== StoreOrderStatus.COMPLETED) {
      const completedOrder = await prisma.storeOrder.findUnique({
        where: { id },
        include: { customer: true, items: true, payments: { orderBy: { createdAt: "desc" }, take: 1 }, invoice: true },
      });
      if (completedOrder?.invoice) {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
        const completedEmail = buildCompletedOrderEmail({
          orderNumber: completedOrder.orderNumber,
          invoiceId: completedOrder.invoiceId,
          customerName: completedOrder.customer.name,
          paymentMethod: completedOrder.payments[0]?.method || "Payment",
          total: completedOrder.total,
          currency: completedOrder.currency,
          invoiceUrl: `${appUrl}/invoice/${completedOrder.invoice.accessToken}`,
          items: completedOrder.items,
        });
        await emailService.sendEmail({ to: completedOrder.customer.email, ...completedEmail });
      }

      // Award XP and notify Discord on completion
      try {
        const { awardOrderXP } = await import("@/lib/xp");
        const { notifyPurchaseCompleted, notifyLevelUp } = await import("@/lib/discord/notify");

        const xpResult = await awardOrderXP(id);
        if (xpResult.success && xpResult.leveledUp && xpResult.newLevel && completedOrder) {
          await notifyLevelUp({
            customerId: completedOrder.customer.id,
            customerName: completedOrder.customer.name,
            newLevel: xpResult.newLevel,
            totalXp: xpResult.newXp || 0,
            xpEarned: xpResult.xpAwarded || 0,
          });
        }
        await notifyPurchaseCompleted(id);
      } catch (e) {
        console.error("[Admin Orders API] XP or Discord notify error:", e);
      }
    }
    return NextResponse.json({ order });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update order" }, { status: 400 });
  }
}
