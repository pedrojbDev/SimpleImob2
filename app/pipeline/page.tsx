"use client";

import { DragEvent, useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { labels } from "@/lib/domain/client-enums";

type PipelineLead = {
  id: string;
  fullName: string;
  phone: string;
  status: string;
  temperature: string;
  minPrice?: string | number | null;
  maxPrice?: string | number | null;
  nextFollowUpAt?: string | null;
  lastContactAt?: string | null;
  preferredCity?: string | null;
  preferredNeighborhood?: string | null;
};

type PipelineResponse = {
  columns: Record<string, PipelineLead[]>;
  statuses: string[];
};

export default function PipelinePage() {
  const [board, setBoard] = useState<PipelineResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [includeClosed, setIncludeClosed] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch(`/api/pipeline?includeClosed=${includeClosed}`, { credentials: "include" });
    const json = await response.json();
    if (!response.ok) {
      setError(json.error?.message ?? "Erro ao carregar pipeline");
      return;
    }
    setBoard(json.data);
  }, [includeClosed]);

  useEffect(() => {
    load();
  }, [load]);

  async function moveLead(leadId: string, status: string) {
    const response = await fetch(`/api/pipeline/leads/${leadId}/stage`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });

    const json = await response.json();
    if (!response.ok) {
      setError(json.error?.message ?? "Nao foi possivel mover lead");
      return;
    }

    await load();
  }

  function onDragStart(event: DragEvent<HTMLDivElement>, leadId: string) {
    event.dataTransfer.setData("text/plain", leadId);
  }

  async function onDrop(event: DragEvent<HTMLDivElement>, status: string) {
    event.preventDefault();
    const leadId = event.dataTransfer.getData("text/plain");
    if (!leadId) return;
    await moveLead(leadId, status);
  }

  return (
    <div>
      <PageHeader
        title="Pipeline"
        description="Arraste leads entre etapas"
        actions={
          <button
            onClick={() => setIncludeClosed((prev) => !prev)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold"
          >
            {includeClosed ? "Ocultar ganhos/perdidos" : "Mostrar ganhos/perdidos"}
          </button>
        }
      />

      {error ? <Card className="mb-3 text-danger-700">{error}</Card> : null}

      <div className="grid gap-3 overflow-auto pb-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7">
        {board?.statuses.map((status) => (
          <Card
            key={status}
            className="min-h-[220px]"
            onDragOver={(event: DragEvent<HTMLDivElement>) => event.preventDefault()}
            onDrop={(event: DragEvent<HTMLDivElement>) => onDrop(event, status)}
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold">{labels.leadStatus[status as keyof typeof labels.leadStatus]}</p>
              <Badge>{board.columns[status]?.length ?? 0}</Badge>
            </div>

            <div className="space-y-2">
              {(board.columns[status] ?? []).map((lead) => (
                <div
                  key={lead.id}
                  draggable
                  onDragStart={(event) => onDragStart(event, lead.id)}
                  className="cursor-move rounded-lg border border-slate-200 bg-slate-50 p-2"
                >
                  <p className="text-sm font-medium">{lead.fullName}</p>
                  <p className="text-xs text-slate-500">{lead.phone}</p>
                  <p className="text-xs text-slate-500">{labels.leadTemperature[lead.temperature as keyof typeof labels.leadTemperature]}</p>
                  <p className="text-xs text-slate-500">
                    Orcamento: {lead.minPrice ? `R$ ${Number(lead.minPrice).toLocaleString("pt-BR")}` : "-"} ate {lead.maxPrice ? `R$ ${Number(lead.maxPrice).toLocaleString("pt-BR")}` : "-"}
                  </p>
                  <p className="text-xs text-slate-500">Follow-up: {lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt).toLocaleDateString("pt-BR") : "-"}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
