import { Lead, LeadInterestType, LeadStatus, LeadTemperature, Property, PropertyStatus, PropertyType, TransactionType, UrgencyLevel } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { scoreLeadPropertyMatch } from "@/lib/services/matching";

function buildLead(overrides: Partial<Lead> = {}): Lead {
  return {
    id: "lead-1",
    ownerUserId: "user-1",
    fullName: "Cliente Teste",
    phone: "11999999999",
    normalizedPhone: "11999999999",
    email: null,
    leadSource: null,
    interestType: LeadInterestType.buy,
    desiredPropertyType: PropertyType.apartment,
    minPrice: "500000" as unknown as Lead["minPrice"],
    maxPrice: "700000" as unknown as Lead["maxPrice"],
    preferredCity: "Salvador",
    preferredNeighborhood: "Pituba",
    bedroomsNeeded: 2,
    status: LeadStatus.new,
    temperature: LeadTemperature.warm,
    lastContactAt: null,
    nextFollowUpAt: null,
    notes: null,
    budgetNotes: null,
    financingNeeded: null,
    urgencyLevel: UrgencyLevel.medium,
    archivedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  };
}

function buildProperty(overrides: Partial<Property> = {}): Property {
  return {
    id: "property-1",
    ownerUserId: "user-1",
    internalCode: "A1",
    title: "Apartamento teste",
    description: "Descricao",
    transactionType: TransactionType.sale,
    propertyType: PropertyType.apartment,
    price: "600000" as unknown as Property["price"],
    condominiumFee: null,
    iptu: null,
    bedrooms: 2,
    bathrooms: 2,
    parkingSpots: 1,
    areaM2: null,
    city: "Salvador",
    neighborhood: "Pituba",
    street: "Rua A",
    streetNumber: null,
    state: "BA",
    complement: null,
    zipCode: null,
    status: PropertyStatus.available,
    commissionType: null,
    commissionValue: null,
    closedAt: null,
    featuredImageUrl: null,
    ownerName: null,
    ownerPhone: null,
    ownerEmail: null,
    notes: null,
    archivedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  };
}

describe("scoreLeadPropertyMatch", () => {
  it("returns deterministic full score for perfect match", () => {
    const lead = buildLead();
    const property = buildProperty();

    const result = scoreLeadPropertyMatch(lead, property);

    expect(result.matchScore).toBe(100);
    expect(Number.isInteger(result.matchScore)).toBe(true);
  });

  it("clamps and stays within 0-100", () => {
    const lead = buildLead({
      interestType: LeadInterestType.rent,
      desiredPropertyType: PropertyType.house,
      preferredCity: "Recife",
      preferredNeighborhood: "Boa Viagem",
      minPrice: "1000000" as unknown as Lead["minPrice"],
      maxPrice: "1200000" as unknown as Lead["maxPrice"],
      bedroomsNeeded: 5
    });

    const property = buildProperty({
      transactionType: TransactionType.sale,
      propertyType: PropertyType.apartment,
      city: "Salvador",
      neighborhood: "Pituba",
      price: "300000" as unknown as Property["price"],
      bedrooms: 1
    });

    const result = scoreLeadPropertyMatch(lead, property);

    expect(result.matchScore).toBeGreaterThanOrEqual(0);
    expect(result.matchScore).toBeLessThanOrEqual(100);
    expect(Number.isInteger(result.matchScore)).toBe(true);
  });
});
