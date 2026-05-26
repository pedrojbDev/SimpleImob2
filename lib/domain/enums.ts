import {
  ActivityType,
  LeadInterestType,
  LeadStatus,
  LeadTemperature,
  PropertyStatus,
  PropertyType,
  TaskPriority,
  TaskStatus,
  TransactionType,
  UrgencyLevel
} from "@prisma/client";

export const transactionTypes = Object.values(TransactionType);
export const propertyTypes = Object.values(PropertyType);
export const propertyStatuses = Object.values(PropertyStatus);
export const leadInterestTypes = Object.values(LeadInterestType);
export const leadStatuses = Object.values(LeadStatus);
export const leadTemperatures = Object.values(LeadTemperature);
export const urgencyLevels = Object.values(UrgencyLevel);
export const activityTypes = Object.values(ActivityType);
export const taskPriorities = Object.values(TaskPriority);
export const taskStatuses = Object.values(TaskStatus);

export const closedLeadStatuses: LeadStatus[] = ["won", "lost"];
export const inactivePropertyStatuses: PropertyStatus[] = ["sold", "rented", "inactive"];
