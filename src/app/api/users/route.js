import bcrypt from "bcrypt";
import { getCurrentUser } from "@/lib/auth";
import { canManageUsers } from "@/lib/permissions";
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

    if (!canManageUsers(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const users = await prisma.user.findMany({
      where: {
        storeId: user.storeId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: {
        id: "desc",
      },
    });

    return Response.json({ users, currentUserId: user.id });
  } catch (error) {
    console.error("GET_USERS_ERROR", error);

    return Response.json(
      { error: "Ошибка при получении сотрудников" },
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

    if (!canManageUsers(user.role)) {
      return Response.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, email, password, role } = body;

    if (!name || !email || !password || !role) {
      return Response.json(
        { error: "Все поля обязательны" },
        { status: 400 }
      );
    }

    if (role !== "MANAGER" && role !== "WORKER") {
      return Response.json(
        { error: "Можно создать только MANAGER или WORKER" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return Response.json(
        { error: "Пользователь с таким email уже существует" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        storeId: user.storeId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return Response.json({ user: newUser });
  } catch (error) {
    console.error("CREATE_USER_ERROR", error);

    return Response.json(
      { error: "Ошибка при создании сотрудника" },
      { status: 500 }
    );
  }
}