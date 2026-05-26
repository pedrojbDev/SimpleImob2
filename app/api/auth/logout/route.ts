import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getAuthContextFromRequest, revokeSession } from "@/lib/auth/session";
import { handleRoute } from "@/lib/api/handler";

export async function POST(request: NextRequest) {
  return handleRoute(async () => {
    const auth = await getAuthContextFromRequest(request);

    if (auth?.session.id) {
      await revokeSession(auth.session.id);
    }

    const response = NextResponse.json({
      data: { success: true },
      error: null,
      meta: null,
      warnings: null
    });

    clearSessionCookie(response);
    return response;
  });
}
