import { getCurrentUser } from "@/lib/auth";
import { canManageStatuses } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

async function getStatusId(paramsPromise) {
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

    if (!canManageStatuses(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const statusId = await getStatusId(params);

    const status = await prisma.status.findFirst({
      where: {
        id: statusId,
        storeId: user.storeId,
      },
    });

    if (!status) {
      return Response.json(
        { error: "Статус не найден" },
        { status: 404 }
      );
    }

    return Response.json({ status });
  } catch (error) {
    console.error("GET_STATUS_ERROR", error);

    return Response.json(
      { error: "Ошибка при получении статуса" },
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

    if (!canManageStatuses(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const statusId = await getStatusId(params);
    const body = await request.json();
    const { name } = body;

    if (!name) {
      return Response.json(
        { error: "Название статуса обязательно" },
        { status: 400 }
      );
    }

    const existingStatus = await prisma.status.findFirst({
      where: {
        id: statusId,
        storeId: user.storeId,
      },
    });

    if (!existingStatus) {
      return Response.json(
        { error: "Статус не найден" },
        { status: 404 }
      );
    }

    const updatedStatus = await prisma.status.update({
      where: {
        id: statusId,
      },
      data: {
        name,
      },
    });

    return Response.json({ status: updatedStatus });
  } catch (error) {
    console.error("UPDATE_STATUS_ERROR", error);

    return Response.json(
      { error: "Ошибка при обновлении статуса" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Необходим вход в систему" },
        { status: 401 }
      );
    }

    if (!canManageStatuses(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const statusId = await getStatusId(params);

    const existingStatus = await prisma.status.findFirst({
      where: {
        id: statusId,
        storeId: user.storeId,
      },
    });

    if (!existingStatus) {
      return Response.json(
        { error: "Статус не найден" },
        { status: 404 }
      );
    }

    const ordersCount = await prisma.order.count({
      where: {
        statusId: existingStatus.id,
      },
    });

    if (ordersCount > 0) {
      return Response.json(
        { error: "Нельзя удалить статус, который уже используется в заказах" },
        { status: 400 }
      );
    }

    await prisma.status.delete({
      where: {
        id: existingStatus.id,
      },
    });

    return Response.json({ message: "Статус удалён" });
  } catch (error) {
    console.error("DELETE_STATUS_ERROR", error);

    return Response.json(
      { error: "Ошибка при удалении статуса" },
      { status: 500 }
    );
  }
}