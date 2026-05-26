import { NextRequest } from "next/server";
import { fail } from "@/lib/api/response";
import { getAuthContextFromRequest } from "@/lib/auth/session";

export async function requireAuth(request: NextRequest) {
  const auth = await getAuthContextFromRequest(request);

  if (!auth) {
    return {
      auth: null,
      response: fail(401, "UNAUTHORIZED", "Sessao invalida ou expirada")
    };
  }

  return {
    auth,
    response: null
  };
}
