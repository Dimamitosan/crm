import { getCurrentUser } from "@/lib/auth";
import { canAccessClients, canManageClients } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { isValidPhone, normalizePhone } from "@/lib/validation";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Необходим вход в систему" },
        { status: 401 }
      );
    }

    if (!canAccessClients(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const clients = await prisma.client.findMany({
      where: {
        storeId: user.storeId,
      },
      orderBy: {
        id: "desc",
      },
    });

    return Response.json({ clients });
  } catch (error) {
    console.error("GET_CLIENTS_ERROR", error);

    return Response.json(
      { error: "Ошибка при получении клиентов" },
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

    if (!canManageClients(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, phone, comment } = body;
    const normalizedPhone = normalizePhone(phone);

    if (!name) {
      return Response.json(
        { error: "Имя клиента обязательно" },
        { status: 400 }
      );
    }

    if (!isValidPhone(normalizedPhone)) {
      return Response.json(
        { error: "Введите корректный номер телефона" },
        { status: 400 }
      );
    }

    const client = await prisma.client.create({
      data: {
        name,
        phone: normalizedPhone || null,
        comment: comment || null,
        storeId: user.storeId,
      },
    });

    return Response.json({ client });
  } catch (error) {
    console.error("CREATE_CLIENT_ERROR", error);

    return Response.json(
      { error: "Ошибка при создании клиента" },
      { status: 500 }
    );
  }
}