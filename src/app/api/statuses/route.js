import { getCurrentUser } from "@/lib/auth";
import { canAccessOrders, canManageStatuses } from "@/lib/permissions";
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

    if (!canManageStatuses(user.role) && !canAccessOrders(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const statuses = await prisma.status.findMany({
      where: {
        storeId: user.storeId,
      },
      orderBy: {
        id: "asc",
      },
    });

    return Response.json({ statuses });
  } catch (error) {
    console.error("GET_STATUSES_ERROR", error);

    return Response.json(
      { error: "Ошибка при получении статусов" },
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

    if (!canManageStatuses(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name } = body;

    if (!name) {
      return Response.json(
        { error: "Название статуса обязательно" },
        { status: 400 }
      );
    }

    const status = await prisma.status.create({
      data: {
        name,
        storeId: user.storeId,
      },
    });

    return Response.json({ status });
  } catch (error) {
    console.error("CREATE_STATUS_ERROR", error);

    return Response.json(
      { error: "Ошибка при создании статуса" },
      { status: 500 }
    );
  }
}