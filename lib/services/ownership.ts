import { prisma } from "@/lib/prisma";

export async function findOwnedProperty(ownerUserId: string, propertyId: string) {
  return prisma.property.findFirst({
    where: {
      id: propertyId,
      ownerUserId
    }
  });
}

export async function findOwnedLead(ownerUserId: string, leadId: string) {
  return prisma.lead.findFirst({
    where: {
      id: leadId,
      ownerUserId
    }
  });
}

export async function findOwnedTask(ownerUserId: string, taskId: string) {
  return prisma.task.findFirst({
    where: {
      id: taskId,
      ownerUserId
    }
  });
}
