import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { AppError } from "@/lib/api/errors";
import { env, isSupabaseStorageEnabled } from "@/lib/env";
import { sanitizeFileName } from "@/lib/utils/string";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const MIME_EXTENSION: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};

export function validateImageFile(file: File) {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new AppError(400, "INVALID_IMAGE_TYPE", "Formato de imagem nao suportado");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new AppError(400, "IMAGE_TOO_LARGE", "Imagem excede 5MB");
  }
}

function buildImageName(file: File) {
  const safeBase = sanitizeFileName(file.name.replace(/\.[^.]+$/, "")) || "imagem";
  const extension = MIME_EXTENSION[file.type] ?? ".bin";
  return `${safeBase}-${randomUUID()}${extension}`;
}

function getSupabaseClient() {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new AppError(500, "STORAGE_CONFIG_ERROR", "Configuracao de storage Supabase incompleta");
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}

function getSupabasePublicPrefix() {
  if (!env.SUPABASE_URL) {
    return "";
  }

  return `${env.SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/${env.SUPABASE_STORAGE_BUCKET}/`;
}

async function saveToSupabaseStorage(params: {
  file: File;
  ownerUserId: string;
  propertyId: string;
}) {
  const { file, ownerUserId, propertyId } = params;
  const supabase = getSupabaseClient();

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const fileName = buildImageName(file);
  const objectPath = `properties/${ownerUserId}/${propertyId}/${fileName}`;

  const { error } = await supabase.storage.from(env.SUPABASE_STORAGE_BUCKET).upload(objectPath, buffer, {
    contentType: file.type,
    upsert: false
  });

  if (error) {
    throw new AppError(500, "STORAGE_UPLOAD_FAILED", "Nao foi possivel enviar imagem para o storage", error.message);
  }

  const { data } = supabase.storage.from(env.SUPABASE_STORAGE_BUCKET).getPublicUrl(objectPath);

  return {
    imageUrl: data.publicUrl
  };
}

async function saveToLocalStorage(params: {
  file: File;
  ownerUserId: string;
  propertyId: string;
}) {
  const { file, ownerUserId, propertyId } = params;

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const fileName = buildImageName(file);

  const relativeDir = path.join("uploads", "properties", ownerUserId, propertyId);
  const absoluteDir = path.join(process.cwd(), "public", relativeDir);
  const absoluteFilePath = path.join(absoluteDir, fileName);

  await fs.mkdir(absoluteDir, { recursive: true });
  await fs.writeFile(absoluteFilePath, buffer);

  return {
    imageUrl: `/${relativeDir.replace(/\\/g, "/")}/${fileName}`
  };
}

export async function savePropertyImage(params: {
  file: File;
  ownerUserId: string;
  propertyId: string;
}) {
  validateImageFile(params.file);

  if (isSupabaseStorageEnabled) {
    return saveToSupabaseStorage(params);
  }

  return saveToLocalStorage(params);
}

async function removeFromSupabaseStorage(imageUrl: string) {
  const prefix = getSupabasePublicPrefix();
  if (!prefix || !imageUrl.startsWith(prefix)) {
    return;
  }

  const objectPath = decodeURIComponent(imageUrl.slice(prefix.length));
  if (!objectPath) {
    return;
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase.storage.from(env.SUPABASE_STORAGE_BUCKET).remove([objectPath]);

  if (error) {
    throw new AppError(500, "STORAGE_DELETE_FAILED", "Nao foi possivel remover imagem do storage", error.message);
  }
}

async function removeFromLocalStorage(imageUrl: string) {
  if (!imageUrl.startsWith("/uploads/")) {
    return;
  }

  const absolutePath = path.join(process.cwd(), "public", imageUrl.replace(/^\//, ""));
  await fs.rm(absolutePath, { force: true });
}

export async function removePropertyImageFile(imageUrl: string) {
  if (isSupabaseStorageEnabled) {
    await removeFromSupabaseStorage(imageUrl);
    return;
  }

  await removeFromLocalStorage(imageUrl);
}
