import bcrypt from "bcrypt";
import { getCurrentUser } from "@/lib/auth";
import { canManageUsers } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function GET(request, { params }) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return Response.json({ error: "Необходим вход в систему" }, { status: 401 });
    }

    if (!canManageUsers(currentUser.role)) {
      return Response.json({ error: "Нет доступа" }, { status: 403 });
    }

    const { id } = await params;
    const userId = Number(id);

    const user = await prisma.user.findFirst({
      where: { id: userId, storeId: currentUser.storeId },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    if (!user) {
      return Response.json({ error: "Сотрудник не найден" }, { status: 404 });
    }

    return Response.json({ user });
  } catch (error) {
    console.error("GET_USER_ERROR", error);
    return Response.json({ error: "Ошибка при получении сотрудника" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return Response.json({ error: "Необходим вход в систему" }, { status: 401 });
    }

    if (!canManageUsers(currentUser.role)) {
      return Response.json({ error: "Нет доступа" }, { status: 403 });
    }

    const { id } = await params;
    const userId = Number(id);
    const body = await request.json();
    const { name, email, password, role } = body;

    if (!name || !email || !role) {
      return Response.json({ error: "Имя, email и роль обязательны" }, { status: 400 });
    }

    if (role !== "MANAGER" && role !== "WORKER") {
      return Response.json({ error: "Можно установить только роль MANAGER или WORKER" }, { status: 400 });
    }

    const existingUser = await prisma.user.findFirst({
      where: { id: userId, storeId: currentUser.storeId },
    });

    if (!existingUser) {
      return Response.json({ error: "Сотрудник не найден" }, { status: 404 });
    }

    if (existingUser.role === "ADMIN") {
      return Response.json({ error: "Нельзя изменять основного администратора магазина" }, { status: 400 });
    }

    const emailOwner = await prisma.user.findUnique({ where: { email } });

    if (emailOwner && emailOwner.id !== existingUser.id) {
      return Response.json({ error: "Пользователь с таким email уже существует" }, { status: 400 });
    }

    const data = { name, email, role };

    if (password) {
      data.passwordHash = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: existingUser.id },
      data,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    return Response.json({ user: updatedUser });
  } catch (error) {
    console.error("UPDATE_USER_ERROR", error);
    return Response.json({ error: "Ошибка при обновлении сотрудника" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return Response.json({ error: "Необходим вход в систему" }, { status: 401 });
    }

    if (!canManageUsers(currentUser.role)) {
      return Response.json({ error: "Нет доступа" }, { status: 403 });
    }

    const { id } = await params;
    const userId = Number(id);

    if (userId === currentUser.id) {
      return Response.json({ error: "Нельзя удалить текущего пользователя" }, { status: 400 });
    }

    const existingUser = await prisma.user.findFirst({
      where: { id: userId, storeId: currentUser.storeId },
    });

    if (!existingUser) {
      return Response.json({ error: "Сотрудник не найден" }, { status: 404 });
    }

    if (existingUser.role === "ADMIN") {
      return Response.json({ error: "Нельзя удалить основного администратора магазина" }, { status: 400 });
    }

    const ordersCount = await prisma.order.count({ where: { userId: existingUser.id } });

    if (ordersCount > 0) {
      return Response.json({ error: "Нельзя удалить сотрудника, у которого уже есть заказы" }, { status: 400 });
    }

    await prisma.user.delete({ where: { id: existingUser.id } });

    return Response.json({ message: "Сотрудник удалён" });
  } catch (error) {
    console.error("DELETE_USER_ERROR", error);
    return Response.json({ error: "Ошибка при удалении сотрудника" }, { status: 500 });
  }
}
