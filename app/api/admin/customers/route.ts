import { NextResponse } from "next/server";
import { StoreOrderStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get("pageSize") ?? 20)));
  const search = url.searchParams.get("search")?.trim();
  const customers = await prisma.storeCustomer.findMany({
    where: search
      ? {
          OR: [
            { id: { contains: search, mode: "insensitive" } },
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * pageSize,
    take: pageSize,
    include: { orders: { select: { status: true, total: true, createdAt: true } } },
  });
  const total = await prisma.storeCustomer.count({
    where: search
      ? { OR: [{ id: { contains: search, mode: "insensitive" } }, { name: { contains: search, mode: "insensitive" } }, { email: { contains: search, mode: "insensitive" } }] }
      : undefined,
  });

  const result = customers.map((customer) => {
    const orders = customer.orders;
    const completed = orders.filter((order) => order.status === StoreOrderStatus.COMPLETED);
    const pending = orders.filter((order) => order.status === StoreOrderStatus.PENDING || order.status === StoreOrderStatus.PROCESSING);
    const lastPurchase = orders.reduce<Date | null>((latest, order) => !latest || order.createdAt > latest ? order.createdAt : latest, null);
    return {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      status: customer.status,
      createdAt: customer.createdAt,
      totalOrders: orders.length,
      completedOrders: completed.length,
      pendingOrders: pending.length,
      totalSpent: completed.reduce((sum, order) => sum + order.total, 0),
      lastPurchase,
    };
  });

  return NextResponse.json({ customers: result, pagination: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
}
