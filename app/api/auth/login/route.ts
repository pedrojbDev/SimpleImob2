import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation/auth";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { createSession, setSessionCookie } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/auth/password";

export async function POST(request: NextRequest) {
  return handleRoute(async () => {
    const body = await request.json();
    const payload = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: {
        email: payload.email.toLowerCase()
      }
    });

    if (!user) {
      return fail(401, "INVALID_CREDENTIALS", "Email ou senha invalidos");
    }

    const isValid = await verifyPassword(payload.password, user.passwordHash);
    if (!isValid) {
      return fail(401, "INVALID_CREDENTIALS", "Email ou senha invalidos");
    }

    const { token, expiresAt } = await createSession(user.id);

    const response = NextResponse.json({
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      },
      error: null,
      meta: null,
      warnings: null
    });

    setSessionCookie(response, token, expiresAt);
    return response;
  });
}
