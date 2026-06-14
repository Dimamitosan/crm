import { getCurrentUser } from "@/lib/auth";
import { canAccessReports } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const COMPLETED_STATUS = "Завершено";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходим вход в систему" }, { status: 401 });
  }
  if (!canAccessReports(user.role)) {
    return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
  }

  const orders = await prisma.order.findMany({
    where: { storeId: user.storeId },
    include: { status: true },
    orderBy: { createdAt: "asc" },
  });

  // Pie chart — all orders grouped by status
  const statusMap = {};
  for (const order of orders) {
    const name = order.status?.name ?? "Без статуса";
    if (!statusMap[name]) statusMap[name] = { count: 0 };
    statusMap[name].count += 1;
  }
  const statusCounts = Object.entries(statusMap).map(([statusName, d]) => ({
    statusName,
    count: d.count,
  }));

  // Revenue — only completed orders
  const completedOrders = orders.filter(
    (o) => o.status?.name === COMPLETED_STATUS
  );

  // Monthly revenue — last 12 months, completed orders only
  const now = new Date();
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      label: d.toLocaleDateString("ru-RU", { month: "short" }),
      revenue: 0,
      ordersCount: 0,
    });
  }
  for (const order of completedOrders) {
    const d = new Date(order.createdAt);
    const entry = months.find(
      (m) => m.year === d.getFullYear() && m.month === d.getMonth() + 1
    );
    if (entry) {
      entry.revenue += Number(order.totalAmount);
      entry.ordersCount += 1;
    }
  }

  const totalRevenue = completedOrders.reduce((s, o) => s + Number(o.totalAmount), 0);
  const totalOrders = orders.length;
  const completedCount = completedOrders.length;
  const avgOrderValue = completedCount > 0 ? totalRevenue / completedCount : 0;

  return NextResponse.json({
    statusCounts,
    monthlyRevenue: months,
    summary: { totalRevenue, totalOrders, completedCount, avgOrderValue },
  });
}
