import { getCurrentUser } from "@/lib/auth";
import { canManageClients, canAccessClients } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { isValidPhone, normalizePhone } from "@/lib/validation";

export async function DELETE(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Необходим вход в систему" }, { status: 401 });
    if (!canManageClients(user.role)) return Response.json({ error: "Нет доступа" }, { status: 403 });

    const { id } = await params;
    const clientId = Number(id);
    const existing = await prisma.client.findFirst({ where: { id: clientId, storeId: user.storeId } });
    if (!existing) return Response.json({ error: "Клиент не найден" }, { status: 404 });

    await prisma.client.delete({ where: { id: clientId } });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("DELETE_CLIENT_ERROR", error);
    return Response.json({ error: "Ошибка при удалении клиента" }, { status: 500 });
  }
}

export async function GET(request, { params }) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json({ error: "Необходим вход в систему" }, { status: 401 });
    }

    if (!canAccessClients(user.role)) {
      return Response.json({ error: "Нет доступа" }, { status: 403 });
    }

    const { id } = await params;
    const clientId = Number(id);

    const client = await prisma.client.findFirst({
      where: { id: clientId, storeId: user.storeId },
    });

    if (!client) {
      return Response.json({ error: "Клиент не найден" }, { status: 404 });
    }

    return Response.json({ client });
  } catch (error) {
    console.error("GET_CLIENT_ERROR", error);
    return Response.json({ error: "Ошибка при получении клиента" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json({ error: "Необходим вход в систему" }, { status: 401 });
    }

    if (!canManageClients(user.role)) {
      return Response.json({ error: "Нет доступа" }, { status: 403 });
    }

    const { id } = await params;
    const clientId = Number(id);
    const body = await request.json();
    const { name, phone, comment } = body;
    const normalizedPhone = normalizePhone(phone);

    if (!name) {
      return Response.json({ error: "Имя клиента обязательно" }, { status: 400 });
    }

    if (!isValidPhone(normalizedPhone)) {
      return Response.json({ error: "Введите корректный номер телефона" }, { status: 400 });
    }

    const existingClient = await prisma.client.findFirst({
      where: { id: clientId, storeId: user.storeId },
    });

    if (!existingClient) {
      return Response.json({ error: "Клиент не найден" }, { status: 404 });
    }

    const updatedClient = await prisma.client.update({
      where: { id: clientId },
      data: {
        name,
        phone: normalizedPhone || null,
        comment: comment || null,
      },
    });

    return Response.json({ client: updatedClient });
  } catch (error) {
    console.error("UPDATE_CLIENT_ERROR", error);
    return Response.json({ error: "Ошибка при обновлении клиента" }, { status: 500 });
  }
}
