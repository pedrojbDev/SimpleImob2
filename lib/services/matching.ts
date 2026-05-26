import { Lead, LeadInterestType, Property, PropertyStatus, TransactionType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { inactivePropertyStatuses } from "@/lib/domain/enums";
import { normalizeString } from "@/lib/utils/string";

const SCORE_WEIGHTS = {
  interestType: 25,
  propertyType: 20,
  propertyTypeNeutral: 10,
  priceExact: 25,
  priceTolerance: 12,
  priceNeutral: 12,
  cityExact: 15,
  cityNeutral: 8,
  neighborhoodExact: 10,
  neighborhoodNeutral: 5,
  bedroomsExact: 5,
  bedroomsNeutral: 2
} as const;

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

type MatchResult = {
  matchScore: number;
  matchReason: string;
};

export function scoreLeadPropertyMatch(lead: Lead, property: Property): MatchResult {
  let score = 0;
  const reasons: string[] = [];

  const expectedTransaction = lead.interestType === LeadInterestType.buy ? TransactionType.sale : TransactionType.rent;
  if (property.transactionType === expectedTransaction) {
    score += SCORE_WEIGHTS.interestType;
    reasons.push(`Tipo de interesse compativel (+${SCORE_WEIGHTS.interestType})`);
  } else {
    reasons.push("Tipo de interesse nao compativel (+0)");
  }

  if (!lead.desiredPropertyType) {
    score += SCORE_WEIGHTS.propertyTypeNeutral;
    reasons.push(`Sem preferencia de tipo (+${SCORE_WEIGHTS.propertyTypeNeutral})`);
  } else if (lead.desiredPropertyType === property.propertyType) {
    score += SCORE_WEIGHTS.propertyType;
    reasons.push(`Tipo de imovel compativel (+${SCORE_WEIGHTS.propertyType})`);
  } else {
    reasons.push("Tipo de imovel nao compativel (+0)");
  }

  const propertyPrice = Number(property.price);
  const min = lead.minPrice != null ? Number(lead.minPrice) : null;
  const max = lead.maxPrice != null ? Number(lead.maxPrice) : null;

  if (min == null && max == null) {
    score += SCORE_WEIGHTS.priceNeutral;
    reasons.push(`Faixa de preco nao informada (+${SCORE_WEIGHTS.priceNeutral})`);
  } else {
    const inRange = (min == null || propertyPrice >= min) && (max == null || propertyPrice <= max);
    if (inRange) {
      score += SCORE_WEIGHTS.priceExact;
      reasons.push(`Preco dentro da faixa (+${SCORE_WEIGHTS.priceExact})`);
    } else {
      let toleranceMatch = false;
      if (min != null && propertyPrice < min && propertyPrice >= min * 0.9) {
        toleranceMatch = true;
      }
      if (max != null && propertyPrice > max && propertyPrice <= max * 1.1) {
        toleranceMatch = true;
      }
      if (toleranceMatch) {
        score += SCORE_WEIGHTS.priceTolerance;
        reasons.push(`Preco proximo da faixa (+${SCORE_WEIGHTS.priceTolerance})`);
      } else {
        reasons.push("Preco fora da faixa (+0)");
      }
    }
  }

  if (!lead.preferredCity) {
    score += SCORE_WEIGHTS.cityNeutral;
    reasons.push(`Cidade nao informada (+${SCORE_WEIGHTS.cityNeutral})`);
  } else if (normalizeString(lead.preferredCity) === normalizeString(property.city)) {
    score += SCORE_WEIGHTS.cityExact;
    reasons.push(`Cidade compativel (+${SCORE_WEIGHTS.cityExact})`);
  } else {
    reasons.push("Cidade diferente (+0)");
  }

  if (!lead.preferredNeighborhood) {
    score += SCORE_WEIGHTS.neighborhoodNeutral;
    reasons.push(`Bairro nao informado (+${SCORE_WEIGHTS.neighborhoodNeutral})`);
  } else if (
    normalizeString(lead.preferredNeighborhood) === normalizeString(property.neighborhood)
  ) {
    score += SCORE_WEIGHTS.neighborhoodExact;
    reasons.push(`Bairro compativel (+${SCORE_WEIGHTS.neighborhoodExact})`);
  } else {
    reasons.push("Bairro diferente (+0)");
  }

  if (lead.bedroomsNeeded == null) {
    score += SCORE_WEIGHTS.bedroomsNeutral;
    reasons.push(`Quantidade de quartos nao informada (+${SCORE_WEIGHTS.bedroomsNeutral})`);
  } else if ((property.bedrooms ?? 0) >= lead.bedroomsNeeded) {
    score += SCORE_WEIGHTS.bedroomsExact;
    reasons.push(`Quantidade de quartos atende (+${SCORE_WEIGHTS.bedroomsExact})`);
  } else {
    reasons.push("Quantidade de quartos insuficiente (+0)");
  }

  return {
    matchScore: clampScore(score),
    matchReason: reasons.join("; ")
  };
}

function isPropertyEligible(property: Property) {
  if (property.archivedAt) {
    return false;
  }
  return !inactivePropertyStatuses.includes(property.status);
}

export async function recomputeMatchesForLead(ownerUserId: string, leadId: string) {
  const lead = await prisma.lead.findFirst({
    where: {
      id: leadId,
      ownerUserId,
      archivedAt: null
    }
  });

  if (!lead) {
    return [];
  }

  const properties = await prisma.property.findMany({
    where: {
      ownerUserId,
      archivedAt: null,
      status: {
        notIn: inactivePropertyStatuses
      }
    },
    orderBy: {
      id: "asc"
    }
  });

  const payload = properties
    .filter(isPropertyEligible)
    .map((property) => {
      const match = scoreLeadPropertyMatch(lead, property);
      return {
        leadId: lead.id,
        propertyId: property.id,
        matchScore: match.matchScore,
        matchReason: match.matchReason
      };
    });

  await prisma.$transaction(async (tx) => {
    await tx.leadPropertyMatch.deleteMany({
      where: {
        leadId: lead.id
      }
    });

    if (payload.length > 0) {
      await tx.leadPropertyMatch.createMany({
        data: payload
      });
    }
  });

  return payload;
}

export async function recomputeMatchesForProperty(ownerUserId: string, propertyId: string) {
  const property = await prisma.property.findFirst({
    where: {
      id: propertyId,
      ownerUserId
    }
  });

  if (!property) {
    return;
  }

  const leads = await prisma.lead.findMany({
    where: {
      ownerUserId,
      archivedAt: null
    }
  });

  await prisma.$transaction(async (tx) => {
    if (!isPropertyEligible(property)) {
      await tx.leadPropertyMatch.deleteMany({
        where: {
          propertyId: property.id
        }
      });
      return;
    }

    for (const lead of leads) {
      const match = scoreLeadPropertyMatch(lead, property);
      await tx.leadPropertyMatch.upsert({
        where: {
          leadId_propertyId: {
            leadId: lead.id,
            propertyId: property.id
          }
        },
        create: {
          leadId: lead.id,
          propertyId: property.id,
          matchScore: match.matchScore,
          matchReason: match.matchReason
        },
        update: {
          matchScore: match.matchScore,
          matchReason: match.matchReason
        }
      });
    }
  });
}
