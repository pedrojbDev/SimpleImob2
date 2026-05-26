import { NextResponse } from "next/server";

export type ApiWarning = {
  code: string;
  message: string;
};

export type ApiMeta = {
  page?: number;
  pageSize?: number;
  total?: number;
};

type SuccessOptions = {
  status?: number;
  meta?: ApiMeta;
  warnings?: ApiWarning[];
};

export function ok<T>(data: T, options: SuccessOptions = {}) {
  const { status = 200, meta, warnings } = options;
  return NextResponse.json(
    {
      data,
      error: null,
      meta: meta ?? null,
      warnings: warnings ?? null
    },
    { status }
  );
}

export function fail(status: number, code: string, message: string, details?: unknown) {
  return NextResponse.json(
    {
      data: null,
      error: {
        code,
        message,
        details: details ?? null
      },
      meta: null,
      warnings: null
    },
    { status }
  );
}
