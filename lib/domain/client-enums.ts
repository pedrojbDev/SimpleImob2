export const transactionTypes = ["sale", "rent"] as const;
export const propertyTypes = ["apartment", "house", "land", "commercial", "other"] as const;
export const propertyStatuses = ["available", "reserved", "sold", "rented", "inactive"] as const;
export const commissionTypes = ["percentage", "fixed"] as const;
export const leadInterestTypes = ["buy", "rent"] as const;
export const leadStatuses = [
  "new",
  "contacted",
  "visit_scheduled",
  "proposal",
  "negotiation",
  "won",
  "lost"
] as const;
export const leadTemperatures = ["cold", "warm", "hot"] as const;
export const urgencyLevels = ["low", "medium", "high"] as const;
export const taskPriorities = ["low", "medium", "high"] as const;
export const taskStatuses = ["pending", "done", "canceled"] as const;
export const activityTypes = ["call", "whatsapp", "email", "visit", "note", "proposal"] as const;

export const labels = {
  transactionType: {
    sale: "Venda",
    rent: "Aluguel"
  },
  propertyType: {
    apartment: "Apartamento",
    house: "Casa",
    land: "Terreno",
    commercial: "Comercial",
    other: "Outro"
  },
  propertyStatus: {
    available: "Disponivel",
    reserved: "Reservado",
    sold: "Vendido",
    rented: "Alugado",
    inactive: "Inativo"
  },
  commissionType: {
    percentage: "Percentual (%)",
    fixed: "Valor fixo (R$)"
  },
  leadInterestType: {
    buy: "Compra",
    rent: "Aluguel"
  },
  leadStatus: {
    new: "Novo",
    contacted: "Contatado",
    visit_scheduled: "Visita agendada",
    proposal: "Proposta",
    negotiation: "Negociacao",
    won: "Ganho",
    lost: "Perdido"
  },
  leadTemperature: {
    cold: "Frio",
    warm: "Morno",
    hot: "Quente"
  },
  urgency: {
    low: "Baixa",
    medium: "Media",
    high: "Alta"
  },
  taskPriority: {
    low: "Baixa",
    medium: "Media",
    high: "Alta"
  },
  taskStatus: {
    pending: "Pendente",
    done: "Concluida",
    canceled: "Cancelada"
  },
  activityType: {
    call: "Ligacao",
    whatsapp: "WhatsApp",
    email: "Email",
    visit: "Visita",
    note: "Anotacao",
    proposal: "Proposta"
  }
};

export type TransactionType = (typeof transactionTypes)[number];
export type PropertyType = (typeof propertyTypes)[number];
export type PropertyStatus = (typeof propertyStatuses)[number];
export type CommissionType = (typeof commissionTypes)[number];
export type LeadInterestType = (typeof leadInterestTypes)[number];
export type LeadStatus = (typeof leadStatuses)[number];
export type LeadTemperature = (typeof leadTemperatures)[number];
export type UrgencyLevel = (typeof urgencyLevels)[number];
export type TaskPriority = (typeof taskPriorities)[number];
export type TaskStatus = (typeof taskStatuses)[number];
export type ActivityType = (typeof activityTypes)[number];
