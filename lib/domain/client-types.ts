import {
  ActivityType,
  LeadInterestType,
  LeadStatus,
  LeadTemperature,
  PropertyStatus,
  PropertyType,
  CommissionType,
  TaskPriority,
  TaskStatus,
  TransactionType,
  UrgencyLevel
} from "@/lib/domain/client-enums";

export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type PropertyImage = {
  id: string;
  imageUrl: string;
  displayOrder: number;
};

export type Property = {
  id: string;
  ownerUserId: string;
  internalCode: string;
  title: string;
  description: string;
  transactionType: TransactionType;
  propertyType: PropertyType;
  price: string | number;
  condominiumFee?: string | number | null;
  iptu?: string | number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  parkingSpots?: number | null;
  areaM2?: string | number | null;
  city: string;
  neighborhood: string;
  street: string;
  streetNumber?: string | null;
  state: string;
  complement?: string | null;
  zipCode?: string | null;
  status: PropertyStatus;
  commissionType?: CommissionType | null;
  commissionValue?: string | number | null;
  closedAt?: string | null;
  featuredImageUrl?: string | null;
  ownerName?: string | null;
  ownerPhone?: string | null;
  ownerEmail?: string | null;
  notes?: string | null;
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  images?: PropertyImage[];
};

export type Lead = {
  id: string;
  ownerUserId: string;
  fullName: string;
  phone: string;
  normalizedPhone: string;
  email?: string | null;
  leadSource?: string | null;
  interestType: LeadInterestType;
  desiredPropertyType?: PropertyType | null;
  minPrice?: string | number | null;
  maxPrice?: string | number | null;
  preferredCity?: string | null;
  preferredNeighborhood?: string | null;
  bedroomsNeeded?: number | null;
  status: LeadStatus;
  temperature: LeadTemperature;
  lastContactAt?: string | null;
  nextFollowUpAt?: string | null;
  notes?: string | null;
  budgetNotes?: string | null;
  financingNeeded?: boolean | null;
  urgencyLevel: UrgencyLevel;
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LeadActivity = {
  id: string;
  leadId: string;
  userId: string;
  activityType: ActivityType;
  description: string;
  activityAt: string;
  createdAt: string;
};

export type Task = {
  id: string;
  ownerUserId: string;
  leadId?: string | null;
  propertyId?: string | null;
  title: string;
  description?: string | null;
  dueAt: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  lead?: Pick<Lead, "id" | "fullName" | "status"> | null;
  property?: Pick<Property, "id" | "title" | "status"> | null;
};

export type LeadPropertyMatch = {
  id: string;
  leadId: string;
  propertyId: string;
  matchScore: number;
  matchReason: string;
  createdAt: string;
  property?: Pick<Property, "id" | "title" | "city" | "neighborhood" | "price" | "status" | "featuredImageUrl">;
  lead?: Pick<Lead, "id" | "fullName" | "phone" | "status" | "nextFollowUpAt">;
};
