import { getCurrentUser } from "@/lib/auth";
import { canAccessOrders, canManageOrders } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

async function getOrderId(paramsPromise) {
  const params = await paramsPromise;
  return Number(params.id);
}

export async function GET(request, { params }) {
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

    const orderId = await getOrderId(params);

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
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
    });

    if (!order) {
      return Response.json(
        { error: "Заказ не найден" },
        { status: 404 }
      );
    }

    return Response.json({ order });
  } catch (error) {
    console.error("GET_ORDER_ERROR", error);

    return Response.json(
      { error: "Ошибка при получении заказа" },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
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

    const orderId = await getOrderId(params);
    const body = await request.json();
    const { statusId } = body;

    if (!statusId) {
      return Response.json(
        { error: "Статус обязателен" },
        { status: 400 }
      );
    }

    const existingOrder = await prisma.order.findFirst({
      where: {
        id: orderId,
        storeId: user.storeId,
      },
    });

    if (!existingOrder) {
      return Response.json(
        { error: "Заказ не найден" },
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

    const updatedOrder = await prisma.order.update({
      where: {
        id: orderId,
      },
      data: {
        statusId: Number(statusId),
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

    return Response.json({ order: updatedOrder });
  } catch (error) {
    console.error("UPDATE_ORDER_ERROR", error);

    return Response.json(
      { error: "Ошибка при обновлении заказа" },
      { status: 500 }
    );
  }
}