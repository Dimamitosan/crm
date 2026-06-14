import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { user: null },
        { status: 401 }
      );
    }

    return Response.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeId: user.storeId,
        storeName: user.store?.name || "",
      },
    });
  } catch (error) {
    console.error("ME_ERROR", error);

    return Response.json(
      { error: "Ошибка при получении пользователя" },
      { status: 500 }
    );
  }
}
