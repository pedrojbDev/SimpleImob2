"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/states/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { labels, leadStatuses } from "@/lib/domain/client-enums";
import { Lead } from "@/lib/domain/client-types";

export default function LeadsPage() {
  const [items, setItems] = useState<Lead[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [includeClosed, setIncludeClosed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", "1");
    params.set("pageSize", "50");
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (includeClosed) params.set("includeClosed", "true");
    return params.toString();
  }, [search, status, includeClosed]);

  const load = useCallback(async () => {
    setError(null);
    const response = await fetch(`/api/leads?${query}`, { credentials: "include" });
    const json = await response.json();
    if (!response.ok) {
      setError(json.error?.message ?? "Erro ao carregar leads");
      return;
    }
    setItems(json.data);
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  async function archive(id: string) {
    await fetch(`/api/leads/${id}/archive`, { method: "POST", credentials: "include" });
    await load();
  }

  async function restore(id: string) {
    await fetch(`/api/leads/${id}/restore`, { method: "POST", credentials: "include" });
    await load();
  }

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Organize contatos e proximos passos"
        actions={
          <Link href="/leads/new">
            <Button>Novo lead</Button>
          </Link>
        }
      />

      <Card className="mb-4">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
          <Input placeholder="Buscar por nome, telefone ou email" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos os status</option>
            {leadStatuses.map((item) => (
              <option key={item} value={item}>{labels.leadStatus[item]}</option>
            ))}
          </Select>
          <Button type="button" variant={includeClosed ? "primary" : "secondary"} onClick={() => setIncludeClosed((prev) => !prev)}>
            {includeClosed ? "Ocultar ganhos/perdidos" : "Mostrar ganhos/perdidos"}
          </Button>
          <Button type="button" variant="secondary" onClick={load}>Atualizar</Button>
        </div>
      </Card>

      {error ? <Card className="mb-4 text-danger-700">{error}</Card> : null}

      {items.length === 0 ? (
        <EmptyState title="Nenhum lead encontrado" description="Cadastre leads para acompanhar sua pipeline." />
      ) : (
        <div className="space-y-3">
          {items.map((lead) => (
            <Card key={lead.id}>
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <Link href={`/leads/${lead.id}`} className="text-base font-semibold text-slate-900">
                    {lead.fullName}
                  </Link>
                  <p className="text-sm text-slate-500">{lead.phone} {lead.email ? `- ${lead.email}` : ""}</p>
                  <p className="text-sm text-slate-500">
                    Proximo follow-up: {lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt).toLocaleString("pt-BR") : "Nao agendado"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{labels.leadStatus[lead.status]}</Badge>
                  <Badge>{labels.leadTemperature[lead.temperature]}</Badge>
                  {lead.archivedAt ? <Badge tone="warning">Arquivado</Badge> : null}
                  <Link href={`/leads/${lead.id}/edit`}><Button variant="secondary">Editar</Button></Link>
                  {lead.archivedAt ? (
                    <Button onClick={() => restore(lead.id)}>Restaurar</Button>
                  ) : (
                    <Button variant="danger" onClick={() => archive(lead.id)}>Arquivar</Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
