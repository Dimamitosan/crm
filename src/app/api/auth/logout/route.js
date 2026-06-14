import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();

  cookieStore.set("userId", "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });

  return Response.json({
    message: "Выход выполнен",
  });
}
