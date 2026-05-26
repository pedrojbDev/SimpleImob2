"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { labels } from "@/lib/domain/client-enums";

type MonthlyPerformance = {
  monthKey: string;
  monthLabel: string;
  leadsCreated: number;
  wonDeals: number;
  lostDeals: number;
  realizedCommission: number;
};

type Metrics = {
  totalProperties: number;
  availableProperties: number;
  totalLeads: number;
  leadsByStage: Record<string, number>;
  pendingTasks: number;
  overdueTasks: number;
  leadsCreatedLast7Days: number;
  wonDealsThisMonth: number;
  lostDealsThisMonth: number;
  commissionRealizedTotal: number;
  commissionPotentialTotal: number;
  commissionRealizedThisMonth: number;
  monthlyPerformance: MonthlyPerformance[];
};

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function getBarWidth(value: number, max: number) {
  if (max <= 0) return 0;
  return Math.max(6, Math.round((value / max) * 100));
}

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/dashboard/metrics", { credentials: "include" });
        const json = await response.json();
        if (!response.ok) throw new Error(json.error?.message ?? "Erro ao carregar dashboard");
        setMetrics(json.data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Erro ao carregar dashboard");
      }
    }

    load();
  }, []);

  const maxLeadSeries = Math.max(
    ...(metrics?.monthlyPerformance.map((item) => Math.max(item.leadsCreated, item.wonDeals, item.lostDeals)) ?? [1])
  );

  const maxCommissionSeries = Math.max(...(metrics?.monthlyPerformance.map((item) => item.realizedCommission) ?? [1]));

  return (
    <div>
      <PageHeader title="Dashboard" description="Resumo rapido da operacao" />

      {error ? <Card className="text-danger-700">{error}</Card> : null}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card>
          <p className="text-xs text-slate-500">Total de imoveis</p>
          <p className="text-2xl font-bold">{metrics?.totalProperties ?? "-"}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Imoveis disponiveis</p>
          <p className="text-2xl font-bold">{metrics?.availableProperties ?? "-"}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Total de leads</p>
          <p className="text-2xl font-bold">{metrics?.totalLeads ?? "-"}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Leads (7 dias)</p>
          <p className="text-2xl font-bold">{metrics?.leadsCreatedLast7Days ?? "-"}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Tarefas pendentes</p>
          <p className="text-2xl font-bold">{metrics?.pendingTasks ?? "-"}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Tarefas atrasadas</p>
          <p className="text-2xl font-bold text-danger-700">{metrics?.overdueTasks ?? "-"}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Ganhos no mes</p>
          <p className="text-2xl font-bold text-emerald-700">{metrics?.wonDealsThisMonth ?? "-"}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Perdidos no mes</p>
          <p className="text-2xl font-bold text-danger-700">{metrics?.lostDealsThisMonth ?? "-"}</p>
        </Card>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
        <Card>
          <p className="text-xs text-slate-500">Comissao realizada (mes)</p>
          <p className="text-2xl font-bold text-emerald-700">{formatCurrency(metrics?.commissionRealizedThisMonth ?? 0)}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Comissao realizada (total)</p>
          <p className="text-2xl font-bold text-emerald-700">{formatCurrency(metrics?.commissionRealizedTotal ?? 0)}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Comissao potencial (ativos)</p>
          <p className="text-2xl font-bold text-brand-700">{formatCurrency(metrics?.commissionPotentialTotal ?? 0)}</p>
        </Card>
      </div>

      <Card className="mt-4">
        <p className="text-sm font-semibold">Performance mensal de leads e vendas</p>
        <p className="text-xs text-slate-500">Ultimos 6 meses</p>
        <div className="mt-3 space-y-3">
          {(metrics?.monthlyPerformance ?? []).map((item) => (
            <div key={item.monthKey} className="rounded-lg border border-slate-200 p-2">
              <p className="mb-2 text-xs font-semibold uppercase text-slate-500">{item.monthLabel}</p>
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-14 text-slate-600">Leads</span>
                  <div className="h-2 flex-1 rounded bg-slate-100">
                    <div className="h-2 rounded bg-brand-600" style={{ width: `${getBarWidth(item.leadsCreated, maxLeadSeries)}%` }} />
                  </div>
                  <span className="w-8 text-right">{item.leadsCreated}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-14 text-slate-600">Ganhos</span>
                  <div className="h-2 flex-1 rounded bg-slate-100">
                    <div className="h-2 rounded bg-emerald-500" style={{ width: `${getBarWidth(item.wonDeals, maxLeadSeries)}%` }} />
                  </div>
                  <span className="w-8 text-right">{item.wonDeals}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-14 text-slate-600">Perdidos</span>
                  <div className="h-2 flex-1 rounded bg-slate-100">
                    <div className="h-2 rounded bg-danger-600" style={{ width: `${getBarWidth(item.lostDeals, maxLeadSeries)}%` }} />
                  </div>
                  <span className="w-8 text-right">{item.lostDeals}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-4">
        <p className="text-sm font-semibold">Comissao realizada por mes</p>
        <p className="text-xs text-slate-500">Baseada em imoveis vendidos/alugados</p>
        <div className="mt-3 space-y-2">
          {(metrics?.monthlyPerformance ?? []).map((item) => (
            <div key={`${item.monthKey}-commission`} className="flex items-center gap-2 text-xs">
              <span className="w-16 uppercase text-slate-500">{item.monthLabel}</span>
              <div className="h-2 flex-1 rounded bg-slate-100">
                <div
                  className="h-2 rounded bg-emerald-600"
                  style={{ width: `${getBarWidth(item.realizedCommission, maxCommissionSeries)}%` }}
                />
              </div>
              <span className="w-24 text-right font-medium text-slate-700">{formatCurrency(item.realizedCommission)}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-4">
        <p className="text-sm font-semibold">Leads por etapa</p>
        <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
          {Object.entries(labels.leadStatus).map(([status, label]) => (
            <div key={status} className="rounded-lg border border-slate-200 p-2">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-lg font-semibold">{metrics?.leadsByStage?.[status] ?? 0}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
