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

export const transactionTypeLabel: Record<TransactionType, string> = {
  sale: "Venda",
  rent: "Aluguel"
};

export const propertyTypeLabel: Record<PropertyType, string> = {
  apartment: "Apartamento",
  house: "Casa",
  land: "Terreno",
  commercial: "Comercial",
  other: "Outro"
};

export const propertyStatusLabel: Record<PropertyStatus, string> = {
  available: "Disponivel",
  reserved: "Reservado",
  sold: "Vendido",
  rented: "Alugado",
  inactive: "Inativo"
};

export const leadInterestTypeLabel: Record<LeadInterestType, string> = {
  buy: "Compra",
  rent: "Aluguel"
};

export const leadStatusLabel: Record<LeadStatus, string> = {
  new: "Novo",
  contacted: "Contatado",
  visit_scheduled: "Visita agendada",
  proposal: "Proposta",
  negotiation: "Negociacao",
  won: "Ganho",
  lost: "Perdido"
};

export const leadTemperatureLabel: Record<LeadTemperature, string> = {
  cold: "Frio",
  warm: "Morno",
  hot: "Quente"
};

export const urgencyLabel: Record<UrgencyLevel, string> = {
  low: "Baixa",
  medium: "Media",
  high: "Alta"
};

export const activityTypeLabel: Record<ActivityType, string> = {
  call: "Ligacao",
  whatsapp: "WhatsApp",
  email: "Email",
  visit: "Visita",
  note: "Anotacao",
  proposal: "Proposta"
};

export const taskPriorityLabel: Record<TaskPriority, string> = {
  low: "Baixa",
  medium: "Media",
  high: "Alta"
};

export const taskStatusLabel: Record<TaskStatus, string> = {
  pending: "Pendente",
  done: "Concluida",
  canceled: "Cancelada"
};
