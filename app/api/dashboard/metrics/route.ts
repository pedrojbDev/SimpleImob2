import { LeadStatus, Prisma, PropertyStatus, TaskStatus } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { handleRoute } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { sevenDaysAgo, startOfMonth } from "@/lib/utils/date";
import { calculateCommissionAmount } from "@/lib/utils/commission";

type MonthWindow = {
  start: Date;
  end: Date;
  key: string;
  label: string;
};

function buildLastMonthWindows(months: number): MonthWindow[] {
  const now = new Date();
  const values: MonthWindow[] = [];

  for (let index = months - 1; index >= 0; index--) {
    const start = new Date(now.getFullYear(), now.getMonth() - index, 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth() - index + 1, 1, 0, 0, 0, 0);
    const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
    const label = start.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });

    values.push({
      start,
      end,
      key,
      label
    });
  }

  return values;
}

function isClosedPropertyStatus(status: PropertyStatus) {
  return status === PropertyStatus.sold || status === PropertyStatus.rented;
}

export async function GET(request: NextRequest) {
  return handleRoute(async () => {
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const ownerFilter: Prisma.PropertyWhereInput = {
      ownerUserId: auth.user.id,
      archivedAt: null
    };

    const ownerLeadFilter: Prisma.LeadWhereInput = {
      ownerUserId: auth.user.id,
      archivedAt: null
    };

    const monthWindows = buildLastMonthWindows(6);

    const [
      totalProperties,
      availableProperties,
      totalLeads,
      leadsByStage,
      pendingTasks,
      overdueTasks,
      leadsCreatedLast7Days,
      wonDealsThisMonth,
      lostDealsThisMonth,
      commissionProperties
    ] = await Promise.all([
      prisma.property.count({ where: ownerFilter }),
      prisma.property.count({
        where: {
          ...ownerFilter,
          status: PropertyStatus.available
        }
      }),
      prisma.lead.count({ where: ownerLeadFilter }),
      prisma.lead.groupBy({
        by: ["status"],
        where: ownerLeadFilter,
        _count: {
          status: true
        }
      }),
      prisma.task.count({
        where: {
          ownerUserId: auth.user.id,
          status: TaskStatus.pending
        }
      }),
      prisma.task.count({
        where: {
          ownerUserId: auth.user.id,
          status: TaskStatus.pending,
          dueAt: {
            lt: new Date()
          }
        }
      }),
      prisma.lead.count({
        where: {
          ...ownerLeadFilter,
          createdAt: {
            gte: sevenDaysAgo()
          }
        }
      }),
      prisma.leadStageHistory.count({
        where: {
          lead: {
            ownerUserId: auth.user.id
          },
          toStatus: LeadStatus.won,
          changedAt: {
            gte: startOfMonth()
          }
        }
      }),
      prisma.leadStageHistory.count({
        where: {
          lead: {
            ownerUserId: auth.user.id
          },
          toStatus: LeadStatus.lost,
          changedAt: {
            gte: startOfMonth()
          }
        }
      }),
      prisma.property.findMany({
        where: {
          ownerUserId: auth.user.id,
          archivedAt: null,
          commissionType: { not: null },
          commissionValue: { not: null }
        },
        select: {
          status: true,
          price: true,
          commissionType: true,
          commissionValue: true,
          closedAt: true,
          updatedAt: true
        }
      })
    ]);

    const leadsByStageMap = leadsByStage.reduce<Record<string, number>>((acc, item) => {
      acc[item.status] = item._count.status;
      return acc;
    }, {});

    const leadMonthlyCounts = await Promise.all(
      monthWindows.map((month) =>
        prisma.lead.count({
          where: {
            ...ownerLeadFilter,
            createdAt: {
              gte: month.start,
              lt: month.end
            }
          }
        })
      )
    );

    const wonMonthlyCounts = await Promise.all(
      monthWindows.map((month) =>
        prisma.leadStageHistory.count({
          where: {
            lead: {
              ownerUserId: auth.user.id
            },
            toStatus: LeadStatus.won,
            changedAt: {
              gte: month.start,
              lt: month.end
            }
          }
        })
      )
    );

    const lostMonthlyCounts = await Promise.all(
      monthWindows.map((month) =>
        prisma.leadStageHistory.count({
          where: {
            lead: {
              ownerUserId: auth.user.id
            },
            toStatus: LeadStatus.lost,
            changedAt: {
              gte: month.start,
              lt: month.end
            }
          }
        })
      )
    );

    const commissionRealizedTotal = commissionProperties
      .filter((property) => isClosedPropertyStatus(property.status))
      .reduce((acc, property) => {
        return (
          acc +
          calculateCommissionAmount({
            price: property.price,
            commissionType: property.commissionType,
            commissionValue: property.commissionValue
          })
        );
      }, 0);

    const commissionPotentialTotal = commissionProperties
      .filter((property) => property.status === PropertyStatus.available || property.status === PropertyStatus.reserved)
      .reduce((acc, property) => {
        return (
          acc +
          calculateCommissionAmount({
            price: property.price,
            commissionType: property.commissionType,
            commissionValue: property.commissionValue
          })
        );
      }, 0);

    const monthlyPerformance = monthWindows.map((month, index) => {
      const realizedCommission = commissionProperties
        .filter((property) => {
          if (!isClosedPropertyStatus(property.status)) {
            return false;
          }

          const closedDate = property.closedAt ?? property.updatedAt;
          return closedDate >= month.start && closedDate < month.end;
        })
        .reduce((acc, property) => {
          return (
            acc +
            calculateCommissionAmount({
              price: property.price,
              commissionType: property.commissionType,
              commissionValue: property.commissionValue
            })
          );
        }, 0);

      return {
        monthKey: month.key,
        monthLabel: month.label,
        leadsCreated: leadMonthlyCounts[index],
        wonDeals: wonMonthlyCounts[index],
        lostDeals: lostMonthlyCounts[index],
        realizedCommission: Math.round(realizedCommission * 100) / 100
      };
    });

    const commissionRealizedThisMonth = monthlyPerformance[monthlyPerformance.length - 1]?.realizedCommission ?? 0;

    return ok({
      totalProperties,
      availableProperties,
      totalLeads,
      leadsByStage: leadsByStageMap,
      pendingTasks,
      overdueTasks,
      leadsCreatedLast7Days,
      wonDealsThisMonth,
      lostDealsThisMonth,
      commissionRealizedTotal: Math.round(commissionRealizedTotal * 100) / 100,
      commissionPotentialTotal: Math.round(commissionPotentialTotal * 100) / 100,
      commissionRealizedThisMonth,
      monthlyPerformance
    });
  });
}
