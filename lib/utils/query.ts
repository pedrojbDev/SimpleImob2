import { ZodTypeAny } from "zod";

export function parseQuery<TSchema extends ZodTypeAny>(url: string, schema: TSchema) {
  const searchParams = new URL(url).searchParams;
  const raw = Object.fromEntries(searchParams.entries());
  return schema.parse(raw);
}

export function getPaginationArgs(page: number, pageSize: number) {
  return {
    skip: (page - 1) * pageSize,
    take: pageSize
  };
}
