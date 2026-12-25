import { NextResponse } from "next/server";
import { StoreOrderStatus, StorePaymentStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

const statuses = new Set(Object.values(StoreOrderStatus));
const paymentStatuses = new Set(Object.values(StorePaymentStatus));

async function adminResponse() {
  const user = await getCurrentUser();
  if (!user) return { response: NextResponse.json({ error: "Authentication required" }, { status: 401 }) };
  if (user.role !== "ADMIN") return { response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  return { user };
}

export async function GET(request: Request) {
  const auth = await adminResponse();
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get("pageSize") ?? 20)));
  const search = url.searchParams.get("search")?.trim();
  const status = url.searchParams.get("status")?.toUpperCase();
  const paymentStatus = url.searchParams.get("paymentStatus")?.toUpperCase();
  const sort = url.searchParams.get("sort") ?? "newest";

  const where = {
    ...(status && statuses.has(status as StoreOrderStatus) ? { status: status as StoreOrderStatus } : {}),
    ...(paymentStatus && paymentStatuses.has(paymentStatus as StorePaymentStatus)
      ? { payments: { some: { status: paymentStatus as StorePaymentStatus } } }
      : {}),
    ...(search
      ? {
          OR: [
            { orderNumber: { contains: search, mode: "insensitive" as const } },
            { invoiceId: { contains: search, mode: "insensitive" as const } },
            { customer: { name: { contains: search, mode: "insensitive" as const } } },
            { customer: { email: { contains: search, mode: "insensitive" as const } } },
            { payments: { some: { transactionId: { contains: search, mode: "insensitive" as const } } } },
          ],
        }
      : {}),
  };
  const orderBy = sort === "oldest" ? { createdAt: "asc" as const } : sort === "highest" ? { total: "desc" as const } : sort === "lowest" ? { total: "asc" as const } : { createdAt: "desc" as const };

  const [orders, total] = await prisma.$transaction([
    prisma.storeOrder.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        customer: true,
        items: true,
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
        invoice: true,
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.storeOrder.count({ where }),
  ]);

  return NextResponse.json({ orders, pagination: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
}
