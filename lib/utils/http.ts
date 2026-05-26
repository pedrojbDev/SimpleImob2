export type ApiEnvelope<T> = {
  data: T | null;
  error: { code: string; message: string; details?: unknown } | null;
  meta: { page?: number; pageSize?: number; total?: number } | null;
  warnings: { code: string; message: string }[] | null;
};

export async function apiFetch<T>(input: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    credentials: "include"
  });

  const json = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok) {
    throw new Error(json.error?.message ?? "Erro inesperado");
  }
  return json;
}
