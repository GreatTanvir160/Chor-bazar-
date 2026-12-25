import {
  Prisma,
  StoreOrderStatus,
  StorePaymentStatus,
} from "@prisma/client";
import { prisma } from "./prisma";

export interface StoreOrderItemInput {
  productId: string;
  quantity: number;
  variantId?: string | null;
  variantName?: string | null;
}

export interface CreateStoreOrderInput {
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  items: StoreOrderItemInput[];
  paymentMethod: string;
  paymentStatus?: StorePaymentStatus;
  transactionId?: string | null;
  currency?: string;
  discount?: number;
  tax?: number;
  fees?: number;
  deferFulfillment?: boolean;
}

function dateKey(date: Date) {
  return Number(date.toISOString().slice(0, 10).replaceAll("-", ""));
}

function invoiceLabel(date: Date, sequence: number) {
  const day = date.toISOString().slice(0, 10).replaceAll("-", "");
  return `SMP-${day}-${String(sequence).padStart(6, "0")}`;
}

function assertPositiveInteger(value: number, label: string) {
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`${label} must be a positive integer`);
  }
}

export async function createStoreOrder(input: CreateStoreOrderInput) {
  if (!input.customerName.trim() || !input.customerEmail.trim()) {
    throw new Error("Customer name and email are required");
  }
  if (!input.items.length) throw new Error("At least one product is required");

  const productIds = [...new Set(input.items.map((item) => item.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, title: true, price: true, stock: true, details: true },
  });
  const productMap = new Map(products.map((product) => [product.id, product]));

  const normalizedItems = input.items.map((item) => {
    assertPositiveInteger(item.quantity, "Quantity");
    const product = productMap.get(item.productId);
    if (!product) throw new Error(`Product ${item.productId} was not found`);
    if (product.stock < item.quantity) throw new Error(`${product.title} is out of stock`);
    return {
      productId: product.id,
      productName: product.title,
      variantId: item.variantId ?? null,
      variantName: item.variantName ?? null,
      quantity: item.quantity,
      unitPrice: product.price,
      discount: 0,
      lineTotal: product.price * item.quantity,
      details: product.details,
    };
  });

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const discount = Math.max(0, input.discount ?? 0);
  const tax = Math.max(0, input.tax ?? 0);
  const fees = Math.max(0, input.fees ?? 0);
  const total = Math.max(0, subtotal - discount + tax + fees);
  const paymentStatus = input.paymentStatus ?? StorePaymentStatus.PENDING;
  const orderStatus = paymentStatus === StorePaymentStatus.PAID
    ? StoreOrderStatus.COMPLETED
    : StoreOrderStatus.PENDING;

  return prisma.$transaction(async (tx) => {
    const normalizedEmail = input.customerEmail.trim().toLowerCase();
    let effectiveUserId = input.userId ?? null;

    if (!effectiveUserId) {
      const matchedUser = await tx.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });
      if (matchedUser) {
        effectiveUserId = matchedUser.id;
      }
    }

    let customer = null;
    if (effectiveUserId) {
      customer = await tx.storeCustomer.findUnique({
        where: { userId: effectiveUserId },
      });

      if (customer) {
        customer = await tx.storeCustomer.update({
          where: { id: customer.id },
          data: {
            name: input.customerName.trim(),
            email: normalizedEmail,
            phone: input.customerPhone ?? undefined,
          },
        });
      } else {
        const existingByEmail = await tx.storeCustomer.findFirst({
          where: { email: normalizedEmail },
        });

        if (existingByEmail) {
          customer = await tx.storeCustomer.update({
            where: { id: existingByEmail.id },
            data: {
              userId: effectiveUserId,
              name: input.customerName.trim(),
              phone: input.customerPhone ?? undefined,
            },
          });
        } else {
          customer = await tx.storeCustomer.create({
            data: {
              userId: effectiveUserId,
              name: input.customerName.trim(),
              email: normalizedEmail,
              phone: input.customerPhone ?? null,
            },
          });
        }
      }
    } else {
      const existingGuest = await tx.storeCustomer.findFirst({
        where: { email: normalizedEmail, userId: null },
      });

      if (existingGuest) {
        customer = await tx.storeCustomer.update({
          where: { id: existingGuest.id },
          data: {
            name: input.customerName.trim(),
            phone: input.customerPhone ?? undefined,
          },
        });
      } else {
        customer = await tx.storeCustomer.create({
          data: {
            userId: null,
            name: input.customerName.trim(),
            email: normalizedEmail,
            phone: input.customerPhone ?? null,
          },
        });
      }
    }

    const now = new Date();
    const sequence = await tx.storeInvoiceSequence.upsert({
      where: { id: dateKey(now) },
      update: { value: { increment: 1 } },
      create: { id: dateKey(now), value: 1 },
      select: { value: true },
    });
    const invoiceId = invoiceLabel(now, sequence.value);

    // If paying with store credit, validate and deduct user balance atomically
    const isCreditPayment = input.paymentMethod === "balance" || input.paymentMethod === "credit";
    if (isCreditPayment) {
      if (!effectiveUserId) {
        throw new Error("You must be logged in to your account to pay with store credit.");
      }

      const userRecord = await tx.user.findUnique({
        where: { id: effectiveUserId },
        select: { id: true, balance: true, email: true },
      });

      if (!userRecord) {
        throw new Error("User account not found.");
      }

      if (userRecord.balance < total) {
        throw new Error(
          `Insufficient store credit balance. You have ৳${userRecord.balance.toFixed(2)}, but order total is ৳${total.toFixed(2)}.`
        );
      }

      const previousBalance = userRecord.balance;
      const newBalance = Math.round((previousBalance - total) * 100) / 100;

      await tx.user.update({
        where: { id: effectiveUserId },
        data: { balance: newBalance },
      });

      await tx.creditTransaction.create({
        data: {
          userId: effectiveUserId,
          amount: -total,
          reason: `Store purchase (${invoiceId})`,
          grantedBy: "System (Checkout)",
          previousBalance,
          newBalance,
        },
      });
    }

    const orderItems = [];
    for (const item of normalizedItems) {
      const product = await tx.product.findUnique({
        where: { id: item.productId },
        select: { stock: true, details: true, title: true },
      });
      if (!product || product.stock < item.quantity) {
        throw new Error(`${item.productName} no longer has enough stock`);
      }

      const details = product.details && typeof product.details === "object" && !Array.isArray(product.details)
        ? product.details as Record<string, unknown>
        : {};
      const deliveryType = details.deliveryType === "manual" ? "manual" : "auto";
      const stockKeys = Array.isArray(details.stockKeys)
        ? details.stockKeys.filter((key): key is string => typeof key === "string" && key.trim().length > 0)
        : [];
      const deliveredKeys = !input.deferFulfillment && deliveryType === "auto" ? stockKeys.slice(0, item.quantity) : [];

      if (!input.deferFulfillment && deliveryType === "auto" && deliveredKeys.length < item.quantity) {
        throw new Error(`${product.title} does not have enough license keys available`);
      }

      if (!input.deferFulfillment) {
        const stockUpdate = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: {
            stock: { decrement: item.quantity },
            ...(deliveryType === "auto" ? { details: { ...details, stockKeys: stockKeys.slice(item.quantity) } } : {}),
          },
        });
        if (stockUpdate.count !== 1) throw new Error(`${item.productName} stock changed; please try again`);
      }

      orderItems.push({
        productId: item.productId,
        productName: item.productName,
        variantId: item.variantId,
        variantName: item.variantName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discount: item.discount,
        lineTotal: item.lineTotal,
        deliverables: deliveredKeys.length ? deliveredKeys : undefined,
      });
    }

    const order = await tx.storeOrder.create({
      data: {
        orderNumber: `ORD-${now.getTime()}-${Math.floor(Math.random() * 1000)}`,
        invoiceId,
        customerId: customer.id,
        status: orderStatus,
        subtotal,
        discount,
        tax,
        fees,
        total,
        currency: input.currency ?? "BDT",
        items: { create: orderItems },
        payments: {
          create: {
            method: input.paymentMethod,
            transactionId: input.transactionId ?? null,
            amount: total,
            currency: input.currency ?? "BDT",
            status: paymentStatus,
          },
        },
        invoice: {
          create: {
            invoiceId,
            customerId: customer.id,
            subtotal,
            discount,
            tax,
            fees,
            total,
            currency: input.currency ?? "BDT",
          },
        },
        statusHistory: {
          create: {
            previous: null,
            next: orderStatus,
            changedBy: input.userId ?? "system",
          },
        },
      },
      include: { items: true, payments: true, invoice: true, customer: true },
    });

    return order;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 15000, maxWait: 10000 });
}

export async function fulfillStoreOrder(orderId: string, paymentId: string, paymentStatus: StorePaymentStatus) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.storeOrder.findUnique({ where: { id: orderId }, include: { items: true, payments: true } });
    if (!order) throw new Error("Order not found");
    const payment = order.payments.find((item) => item.id === paymentId);
    if (!payment) throw new Error("Payment not found");
    if (payment.status === StorePaymentStatus.PAID) return order;

    const deliveredItems = [];
    for (const item of order.items) {
      const product = await tx.product.findUnique({ where: { id: item.productId }, select: { stock: true, details: true, title: true } });
      if (!product || product.stock < item.quantity) throw new Error(`${item.productName} is out of stock`);
      const details = product.details && typeof product.details === "object" && !Array.isArray(product.details) ? product.details as Record<string, unknown> : {};
      const keys = Array.isArray(details.stockKeys) ? details.stockKeys.filter((key): key is string => typeof key === "string" && key.trim().length > 0) : [];
      const deliveredKeys = details.deliveryType === "manual" ? [] : keys.slice(0, item.quantity);
      if (details.deliveryType !== "manual" && deliveredKeys.length < item.quantity) throw new Error(`${product.title} does not have enough license keys`);
      await tx.product.update({ where: { id: product === null ? "" : item.productId }, data: { stock: { decrement: item.quantity }, ...(details.deliveryType !== "manual" ? { details: { ...details, stockKeys: keys.slice(item.quantity) } } : {}) } });
      await tx.storeOrderItem.update({ where: { id: item.id }, data: { deliverables: deliveredKeys } });
      deliveredItems.push(...deliveredKeys);
    }

    await tx.storePayment.update({ where: { id: paymentId }, data: { status: paymentStatus, confirmedAt: paymentStatus === StorePaymentStatus.PAID ? new Date() : undefined } });
    return tx.storeOrder.update({ where: { id: orderId }, data: { status: StoreOrderStatus.PROCESSING }, include: { items: true, payments: true } });
  }, { timeout: 15000, maxWait: 10000 });
}

export async function updateStoreOrderStatus(orderId: string, status: StoreOrderStatus, adminId: string) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.storeOrder.findUnique({ where: { id: orderId }, select: { status: true } });
    if (!current) throw new Error("Order not found");
    if (current.status === status) return current;

    return tx.storeOrder.update({
      where: { id: orderId },
      data: {
        status,
        statusHistory: {
          create: { previous: current.status, next: status, changedBy: adminId },
        },
      },
      include: { statusHistory: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
  }, { timeout: 10000, maxWait: 5000 });
}
