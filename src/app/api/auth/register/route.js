import bcrypt from "bcrypt";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { buildDefaultStatuses } from "@/lib/default-statuses";

export async function POST(request) {
  try {
    const body = await request.json();
    const { storeName, name, email, password } = body;

    if (!storeName || !name || !email || !password) {
      return Response.json(
        { error: "Все поля обязательны" },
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

    const store = await prisma.store.create({
      data: {
        name: storeName,
      },
    });

    await prisma.status.createMany({
      data: buildDefaultStatuses(store.id),
    });

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "ADMIN",
        storeId: store.id,
      },
    });

    const cookieStore = await cookies();
    cookieStore.set("userId", String(user.id), {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return Response.json({
      message: "Регистрация прошла успешно",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeId: user.storeId,
      },
    });
  } catch (error) {
    console.error("REGISTER_ERROR", error);

    return Response.json(
      { error: "Ошибка при регистрации" },
      { status: 500 }
    );
  }
}