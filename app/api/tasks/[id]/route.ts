import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { taskPayloadSchema } from "@/lib/validation/task";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const existing = await prisma.task.findFirst({
      where: {
        id,
        ownerUserId: auth.user.id
      }
    });
    if (!existing) return fail(404, "TASK_NOT_FOUND", "Tarefa nao encontrada");

    const body = await request.json();
    const payload = taskPayloadSchema.partial().parse(body);

    if (payload.leadId) {
      const lead = await prisma.lead.findFirst({ where: { id: payload.leadId, ownerUserId: auth.user.id } });
      if (!lead) return fail(404, "LEAD_NOT_FOUND", "Lead nao encontrado para vincular tarefa");
    }

    if (payload.propertyId) {
      const property = await prisma.property.findFirst({ where: { id: payload.propertyId, ownerUserId: auth.user.id } });
      if (!property) return fail(404, "PROPERTY_NOT_FOUND", "Imovel nao encontrado para vincular tarefa");
    }

    const task = await prisma.task.update({
      where: {
        id
      },
      data: {
        leadId: payload.leadId,
        propertyId: payload.propertyId,
        title: payload.title,
        description: payload.description,
        dueAt: payload.dueAt ? new Date(payload.dueAt) : undefined,
        priority: payload.priority,
        status: payload.status
      }
    });

    return ok(task);
  });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleRoute(async () => {
    const { id } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const existing = await prisma.task.findFirst({
      where: {
        id,
        ownerUserId: auth.user.id
      }
    });
    if (!existing) return fail(404, "TASK_NOT_FOUND", "Tarefa nao encontrada");

    await prisma.task.delete({ where: { id } });
    return ok({ success: true });
  });
}
