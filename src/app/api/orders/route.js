import { getCurrentUser } from "@/lib/auth";
import { canAccessOrders, canManageOrders } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Необходим вход в систему" },
        { status: 401 }
      );
    }

    if (!canAccessOrders(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const orders = await prisma.order.findMany({
      where: {
        storeId: user.storeId,
      },
      include: {
        client: true,
        status: true,
        user: true,
        orderItems: {
          include: {
            item: true,
          },
        },
      },
      orderBy: {
        id: "desc",
      },
    });

    return Response.json({ orders });
  } catch (error) {
    console.error("GET_ORDERS_ERROR", error);

    return Response.json(
      { error: "Ошибка при получении заказов" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Необходим вход в систему" },
        { status: 401 }
      );
    }

    if (!canManageOrders(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { clientId, statusId, comment, items } = body;

    if (!clientId || !statusId || !items || !Array.isArray(items) || items.length === 0) {
      return Response.json(
        { error: "Клиент, статус и хотя бы одна позиция обязательны" },
        { status: 400 }
      );
    }

    const client = await prisma.client.findFirst({
      where: {
        id: Number(clientId),
        storeId: user.storeId,
      },
    });

    if (!client) {
      return Response.json(
        { error: "Клиент не найден" },
        { status: 404 }
      );
    }

    const status = await prisma.status.findFirst({
      where: {
        id: Number(statusId),
        storeId: user.storeId,
      },
    });

    if (!status) {
      return Response.json(
        { error: "Статус не найден" },
        { status: 404 }
      );
    }

    let totalAmount = 0;
    const preparedItems = [];

    for (const orderItem of items) {
      const itemId = Number(orderItem.itemId);
      const quantity = Number(orderItem.quantity);

      if (!itemId || !quantity || quantity < 1) {
        return Response.json(
          { error: "Некорректные данные позиции заказа" },
          { status: 400 }
        );
      }

      const item = await prisma.item.findFirst({
        where: {
          id: itemId,
          storeId: user.storeId,
        },
      });

      if (!item) {
        return Response.json(
          { error: "Одна из позиций не найдена" },
          { status: 404 }
        );
      }

      const price = Number(item.price);
      const amount = price * quantity;

      totalAmount += amount;

      preparedItems.push({
        itemId: item.id,
        quantity,
        price,
        amount,
      });
    }

    const order = await prisma.$transaction(async (tx) => {
      const storeOrderCount = await tx.order.count({
        where: { storeId: user.storeId },
      });
      return tx.order.create({
        data: {
          clientId: Number(clientId),
          statusId: Number(statusId),
          storeId: user.storeId,
          userId: user.id,
          comment: comment || null,
          totalAmount,
          storeOrderNumber: storeOrderCount + 1,
          orderItems: {
            create: preparedItems,
          },
        },
        include: {
          client: true,
          status: true,
          user: true,
          orderItems: {
            include: {
              item: true,
            },
          },
        },
      });
    });

    return Response.json({ order });
  } catch (error) {
    console.error("CREATE_ORDER_ERROR", error);

    return Response.json(
      { error: "Ошибка при создании заказа" },
      { status: 500 }
    );
  }
}
