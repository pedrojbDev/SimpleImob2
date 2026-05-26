"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/ui/page-header";
import { labels, activityTypes } from "@/lib/domain/client-enums";
import { Lead, LeadActivity, LeadPropertyMatch } from "@/lib/domain/client-types";

type StageHistoryItem = {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  changedAt: string;
};

type LeadDetailResponse = Lead & {
  activities: LeadActivity[];
  stageHistory: StageHistoryItem[];
  matches: LeadPropertyMatch[];
};

export default function LeadDetailsPage() {
  const params = useParams<{ id: string }>();
  const [lead, setLead] = useState<LeadDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activityType, setActivityType] = useState("call");
  const [activityDescription, setActivityDescription] = useState("");

  const load = useCallback(async () => {
    const response = await fetch(`/api/leads/${params.id}`, { credentials: "include" });
    const json = await response.json();
    if (!response.ok) {
      setError(json.error?.message ?? "Erro ao carregar lead");
      return;
    }
    setLead(json.data);
  }, [params.id]);

  useEffect(() => {
    if (params.id) load();
  }, [params.id, load]);

  async function archive() {
    await fetch(`/api/leads/${params.id}/archive`, { method: "POST", credentials: "include" });
    await load();
  }

  async function restore() {
    await fetch(`/api/leads/${params.id}/restore`, { method: "POST", credentials: "include" });
    await load();
  }

  async function recomputeMatches() {
    await fetch(`/api/leads/${params.id}/matches/recompute`, { method: "POST", credentials: "include" });
    await load();
  }

  async function addActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch(`/api/leads/${params.id}/activities`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activityType,
        description: activityDescription
      })
    });

    const json = await response.json();
    if (!response.ok) {
      setError(json.error?.message ?? "Erro ao registrar atividade");
      return;
    }

    setActivityDescription("");
    await load();
  }

  if (!lead) {
    return <Card>Carregando...</Card>;
  }

  return (
    <div>
      <PageHeader
        title={lead.fullName}
        description={`${lead.phone}${lead.email ? ` - ${lead.email}` : ""}`}
        actions={
          <>
            <Link href={`/leads/${lead.id}/edit`}><Button variant="secondary">Editar</Button></Link>
            <Button variant="secondary" onClick={recomputeMatches}>Recalcular matches</Button>
            {lead.archivedAt ? (
              <Button onClick={restore}>Restaurar</Button>
            ) : (
              <Button variant="danger" onClick={archive}>Arquivar</Button>
            )}
          </>
        }
      />

      {error ? <Card className="mb-3 text-danger-700">{error}</Card> : null}

      <div className="grid gap-3 md:grid-cols-3">
        <Card className="md:col-span-2">
          <div className="flex flex-wrap gap-2">
            <Badge>{labels.leadStatus[lead.status]}</Badge>
            <Badge>{labels.leadTemperature[lead.temperature]}</Badge>
            <Badge>{labels.urgency[lead.urgencyLevel]}</Badge>
          </div>
          <p className="mt-2 text-sm text-slate-600">Interesse: {labels.leadInterestType[lead.interestType]}</p>
          <p className="text-sm text-slate-600">Cidade preferida: {lead.preferredCity || "Nao informada"}</p>
          <p className="text-sm text-slate-600">Bairro preferido: {lead.preferredNeighborhood || "Nao informado"}</p>
          <p className="text-sm text-slate-600">
            Faixa de preco: {lead.minPrice ? `R$ ${Number(lead.minPrice).toLocaleString("pt-BR")}` : "-"} ate {lead.maxPrice ? `R$ ${Number(lead.maxPrice).toLocaleString("pt-BR")}` : "-"}
          </p>
          <p className="text-sm text-slate-600">
            Proximo follow-up: {lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt).toLocaleString("pt-BR") : "Nao agendado"}
          </p>
        </Card>

        <Card>
          <p className="text-sm font-semibold">Nova atividade</p>
          <form onSubmit={addActivity} className="mt-2 space-y-2">
            <Select value={activityType} onChange={(e) => setActivityType(e.target.value)}>
              {activityTypes.map((item) => (
                <option key={item} value={item}>{labels.activityType[item]}</option>
              ))}
            </Select>
            <Textarea value={activityDescription} onChange={(e) => setActivityDescription(e.target.value)} rows={3} required />
            <Button type="submit" className="w-full">Registrar</Button>
          </form>
        </Card>
      </div>

      <Card className="mt-3">
        <p className="text-sm font-semibold">Historico de atividades</p>
        <div className="mt-2 space-y-2">
          {lead.activities.length ? (
            lead.activities.map((activity) => (
              <div key={activity.id} className="rounded-lg border border-slate-200 p-3">
                <p className="text-sm font-medium">{labels.activityType[activity.activityType]}</p>
                <p className="text-sm text-slate-600">{activity.description}</p>
                <p className="text-xs text-slate-500">{new Date(activity.activityAt).toLocaleString("pt-BR")}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">Nenhuma atividade registrada.</p>
          )}
        </div>
      </Card>

      <Card className="mt-3">
        <p className="text-sm font-semibold">Historico de etapas</p>
        <div className="mt-2 space-y-2">
          {lead.stageHistory.length ? (
            lead.stageHistory.map((item) => (
              <div key={item.id} className="rounded-lg border border-slate-200 p-2 text-sm">
                <p>
                  {item.fromStatus ? labels.leadStatus[item.fromStatus as keyof typeof labels.leadStatus] : "Inicio"}{" "}
                  {"->"} {labels.leadStatus[item.toStatus as keyof typeof labels.leadStatus]}
                </p>
                <p className="text-xs text-slate-500">{new Date(item.changedAt).toLocaleString("pt-BR")}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">Nenhuma movimentacao registrada.</p>
          )}
        </div>
      </Card>

      <Card className="mt-3">
        <p className="text-sm font-semibold">Imoveis compativeis</p>
        <div className="mt-2 space-y-2">
          {lead.matches.length ? (
            lead.matches.map((match) => (
              <div key={match.id} className="rounded-lg border border-slate-200 p-3">
                <p className="text-sm font-medium">{match.property?.title} - Score {match.matchScore}</p>
                <p className="text-xs text-slate-500">{match.matchReason}</p>
                {match.property?.id ? <Link href={`/properties/${match.property.id}`} className="text-xs text-brand-700">Ver imovel</Link> : null}
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">Sem matches calculados.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
