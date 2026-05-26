import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { activityPayloadSchema } from "@/lib/validation/activity";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const lead = await prisma.lead.findFirst({ where: { id, ownerUserId: auth.user.id } });
    if (!lead) return fail(404, "LEAD_NOT_FOUND", "Lead nao encontrado");

    const items = await prisma.leadActivity.findMany({
      where: { leadId: id },
      orderBy: [{ activityAt: "desc" }, { createdAt: "desc" }]
    });

    return ok(items);
  });
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const lead = await prisma.lead.findFirst({ where: { id, ownerUserId: auth.user.id } });
    if (!lead) return fail(404, "LEAD_NOT_FOUND", "Lead nao encontrado");

    const body = await request.json();
    const payload = activityPayloadSchema.parse(body);

    const activity = await prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        userId: auth.user.id,
        activityType: payload.activityType,
        description: payload.description,
        activityAt: payload.activityAt ? new Date(payload.activityAt) : new Date()
      }
    });

    return ok(activity, { status: 201 });
  });
}
