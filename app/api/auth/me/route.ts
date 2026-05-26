import { NextRequest } from "next/server";
import { getAuthContextFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/api/response";
import { handleRoute } from "@/lib/api/handler";

export async function GET(request: NextRequest) {
  return handleRoute(async () => {
    const auth = await getAuthContextFromRequest(request);

    if (!auth) {
      return fail(401, "UNAUTHORIZED", "Sessao invalida ou expirada");
    }

    return ok({
      user: {
        id: auth.user.id,
        name: auth.user.name,
        email: auth.user.email,
        role: auth.user.role
      }
    });
  });
}
