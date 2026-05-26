import { z } from "zod";

const envSchema = z
  .object({
    DATABASE_URL: z.string().min(1).default("postgresql://postgres:postgres@localhost:5432/simpleimob"),
    DIRECT_URL: z.string().optional(),
    SESSION_SECRET: z.string().min(16).default("development-session-secret-change"),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    NEXT_PUBLIC_APP_NAME: z.string().default("SimpleImob CRM"),
    IMAGE_STORAGE_PROVIDER: z.enum(["local", "supabase"]).default("local"),
    SUPABASE_URL: z.string().url().optional(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
    SUPABASE_STORAGE_BUCKET: z.string().min(1).default("property-images")
  })
  .superRefine((value, context) => {
    if (value.IMAGE_STORAGE_PROVIDER !== "supabase") {
      return;
    }

    if (!value.SUPABASE_URL) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "SUPABASE_URL is required when IMAGE_STORAGE_PROVIDER=supabase",
        path: ["SUPABASE_URL"]
      });
    }

    if (!value.SUPABASE_SERVICE_ROLE_KEY) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "SUPABASE_SERVICE_ROLE_KEY is required when IMAGE_STORAGE_PROVIDER=supabase",
        path: ["SUPABASE_SERVICE_ROLE_KEY"]
      });
    }
  });

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  DIRECT_URL: process.env.DIRECT_URL,
  SESSION_SECRET: process.env.SESSION_SECRET,
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  IMAGE_STORAGE_PROVIDER: process.env.IMAGE_STORAGE_PROVIDER,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_STORAGE_BUCKET: process.env.SUPABASE_STORAGE_BUCKET
});

export const isProduction = env.NODE_ENV === "production";
export const isSupabaseStorageEnabled = env.IMAGE_STORAGE_PROVIDER === "supabase";
