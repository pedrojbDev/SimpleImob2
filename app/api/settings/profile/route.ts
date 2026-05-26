import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { updateProfileSchema } from "@/lib/validation/auth";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

export async function PATCH(request: NextRequest) {
  return handleRoute(async () => {
    const { auth, response } = await requireAuth(request);
    if (!auth) {
      return response;
    }

    const body = await request.json();
    const payload = updateProfileSchema.parse(body);

    if (payload.email && payload.email.toLowerCase() !== auth.user.email) {
      const existing = await prisma.user.findUnique({
        where: { email: payload.email.toLowerCase() }
      });
      if (existing) {
        return fail(409, "EMAIL_ALREADY_EXISTS", "Ja existe usuario com esse email");
      }
    }

    let passwordHash: string | undefined;
    if (payload.newPassword) {
      const hasCurrentPassword = payload.currentPassword
        ? await verifyPassword(payload.currentPassword, auth.user.passwordHash)
        : false;

      if (!hasCurrentPassword) {
        return fail(400, "INVALID_CURRENT_PASSWORD", "Senha atual invalida");
      }

      passwordHash = await hashPassword(payload.newPassword);
    }

    const user = await prisma.user.update({
      where: { id: auth.user.id },
      data: {
        name: payload.name ?? undefined,
        email: payload.email?.toLowerCase() ?? undefined,
        passwordHash
      }
    });

    return ok({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  });
}
