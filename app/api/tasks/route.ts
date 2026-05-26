import { Prisma, TaskStatus } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { parseQuery, getPaginationArgs } from "@/lib/utils/query";
import { taskListQuerySchema, taskPayloadSchema } from "@/lib/validation/task";
import { endOfToday, startOfToday } from "@/lib/utils/date";

export async function GET(request: NextRequest) {
  return handleRoute(async () => {
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const query = parseQuery(request.url, taskListQuerySchema);
    const { page, pageSize, search, status, includeDone, dueToday, overdue } = query;

    const where: Prisma.TaskWhereInput = {
      ownerUserId: auth.user.id,
      status: status
        ? status
        : includeDone
          ? undefined
          : {
              notIn: [TaskStatus.done, TaskStatus.canceled]
            },
      dueAt: dueToday
        ? {
            gte: startOfToday(),
            lte: endOfToday()
          }
        : overdue
          ? {
              lt: new Date()
            }
          : undefined,
      title: search
        ? {
            contains: search,
            mode: "insensitive"
          }
        : undefined
    };

    if (overdue && !status) {
      where.status = TaskStatus.pending;
    }

    const [items, total] = await Promise.all([
      prisma.task.findMany({
        where,
        orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
        ...getPaginationArgs(page, pageSize),
        include: {
          lead: {
            select: {
              id: true,
              fullName: true,
              status: true
            }
          },
          property: {
            select: {
              id: true,
              title: true,
              status: true
            }
          }
        }
      }),
      prisma.task.count({ where })
    ]);

    return ok(items, {
      meta: {
        page,
        pageSize,
        total
      }
    });
  });
}

export async function POST(request: NextRequest) {
  return handleRoute(async () => {
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const body = await request.json();
    const payload = taskPayloadSchema.parse(body);

    if (payload.leadId) {
      const lead = await prisma.lead.findFirst({
        where: {
          id: payload.leadId,
          ownerUserId: auth.user.id
        }
      });
      if (!lead) return fail(404, "LEAD_NOT_FOUND", "Lead nao encontrado para vincular tarefa");
    }

    if (payload.propertyId) {
      const property = await prisma.property.findFirst({
        where: {
          id: payload.propertyId,
          ownerUserId: auth.user.id
        }
      });
      if (!property) return fail(404, "PROPERTY_NOT_FOUND", "Imovel nao encontrado para vincular tarefa");
    }

    const task = await prisma.task.create({
      data: {
        ownerUserId: auth.user.id,
        leadId: payload.leadId,
        propertyId: payload.propertyId,
        title: payload.title,
        description: payload.description,
        dueAt: new Date(payload.dueAt),
        priority: payload.priority,
        status: payload.status
      }
    });

    return ok(task, { status: 201 });
  });
}
