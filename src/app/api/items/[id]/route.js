import { getCurrentUser } from "@/lib/auth";
import { canAccessItems, canManageItems } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function DELETE(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Необходим вход в систему" }, { status: 401 });
    if (!canManageItems(user.role)) return Response.json({ error: "Нет доступа" }, { status: 403 });

    const { id } = await params;
    const itemId = Number(id);
    const existing = await prisma.item.findFirst({ where: { id: itemId, storeId: user.storeId } });
    if (!existing) return Response.json({ error: "Позиция не найдена" }, { status: 404 });

    await prisma.item.delete({ where: { id: itemId } });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("DELETE_ITEM_ERROR", error);
    return Response.json({ error: "Ошибка при удалении позиции" }, { status: 500 });
  }
}

export async function GET(request, { params }) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json({ error: "Необходим вход в систему" }, { status: 401 });
    }

    if (!canAccessItems(user.role)) {
      return Response.json({ error: "Нет доступа" }, { status: 403 });
    }

    const { id } = await params;
    const itemId = Number(id);

    const item = await prisma.item.findFirst({
      where: { id: itemId, storeId: user.storeId },
    });

    if (!item) {
      return Response.json({ error: "Позиция не найдена" }, { status: 404 });
    }

    return Response.json({ item });
  } catch (error) {
    console.error("GET_ITEM_ERROR", error);
    return Response.json({ error: "Ошибка при получении позиции" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json({ error: "Необходим вход в систему" }, { status: 401 });
    }

    if (!canManageItems(user.role)) {
      return Response.json({ error: "Нет доступа" }, { status: 403 });
    }

    const { id } = await params;
    const itemId = Number(id);
    const body = await request.json();
    const { name, type, description, price } = body;

    if (!name || !type || !price) {
      return Response.json({ error: "Название, тип и цена обязательны" }, { status: 400 });
    }

    if (type !== "PRODUCT" && type !== "SERVICE") {
      return Response.json({ error: "Некорректный тип позиции" }, { status: 400 });
    }

    const existingItem = await prisma.item.findFirst({
      where: { id: itemId, storeId: user.storeId },
    });

    if (!existingItem) {
      return Response.json({ error: "Позиция не найдена" }, { status: 404 });
    }

    const updatedItem = await prisma.item.update({
      where: { id: itemId },
      data: {
        name,
        type,
        description: description || null,
        price: Number(price),
      },
    });

    return Response.json({ item: updatedItem });
  } catch (error) {
    console.error("UPDATE_ITEM_ERROR", error);
    return Response.json({ error: "Ошибка при обновлении позиции" }, { status: 500 });
  }
}
