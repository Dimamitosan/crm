import { getCurrentUser } from "@/lib/auth";
import { canAccessItems, canManageItems } from "@/lib/permissions";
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

    if (!canAccessItems(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const items = await prisma.item.findMany({
      where: {
        storeId: user.storeId,
      },
      orderBy: {
        id: "desc",
      },
    });

    return Response.json({ items });
  } catch (error) {
    console.error("GET_ITEMS_ERROR", error);

    return Response.json(
      { error: "Ошибка при получении позиций" },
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

    if (!canManageItems(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, type, description, price } = body;

    if (!name || !type || !price) {
      return Response.json(
        { error: "Название, тип и цена обязательны" },
        { status: 400 }
      );
    }

    if (type !== "PRODUCT" && type !== "SERVICE") {
      return Response.json(
        { error: "Некорректный тип позиции" },
        { status: 400 }
      );
    }

    const item = await prisma.item.create({
      data: {
        name,
        type,
        description: description || null,
        price: Number(price),
        storeId: user.storeId,
      },
    });

    return Response.json({ item });
  } catch (error) {
    console.error("CREATE_ITEM_ERROR", error);

    return Response.json(
      { error: "Ошибка при создании позиции" },
      { status: 500 }
    );
  }
}
