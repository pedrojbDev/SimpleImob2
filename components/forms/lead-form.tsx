"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  labels,
  leadInterestTypes,
  leadStatuses,
  leadTemperatures,
  propertyTypes,
  urgencyLevels
} from "@/lib/domain/client-enums";
import { Lead } from "@/lib/domain/client-types";

function toDateTimeLocal(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function asNumberOrNull(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value.replace(",", "."));
  return Number.isNaN(parsed) ? null : parsed;
}

type LeadFormProps = {
  mode: "create" | "edit";
  lead?: Lead;
};

export function LeadForm({ mode, lead }: LeadFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const initial = useMemo(
    () => ({
      fullName: lead?.fullName ?? "",
      phone: lead?.phone ?? "",
      email: lead?.email ?? "",
      leadSource: lead?.leadSource ?? "",
      interestType: lead?.interestType ?? "buy",
      desiredPropertyType: lead?.desiredPropertyType ?? "",
      minPrice: lead?.minPrice ? String(lead.minPrice) : "",
      maxPrice: lead?.maxPrice ? String(lead.maxPrice) : "",
      preferredCity: lead?.preferredCity ?? "",
      preferredNeighborhood: lead?.preferredNeighborhood ?? "",
      bedroomsNeeded: lead?.bedroomsNeeded != null ? String(lead.bedroomsNeeded) : "",
      status: lead?.status ?? "new",
      temperature: lead?.temperature ?? "warm",
      lastContactAt: toDateTimeLocal(lead?.lastContactAt),
      nextFollowUpAt: toDateTimeLocal(lead?.nextFollowUpAt),
      notes: lead?.notes ?? "",
      budgetNotes: lead?.budgetNotes ?? "",
      financingNeeded: lead?.financingNeeded ? "true" : "false",
      urgencyLevel: lead?.urgencyLevel ?? "medium"
    }),
    [lead]
  );

  const [form, setForm] = useState(initial);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setWarning(null);

    try {
      const payload = {
        fullName: form.fullName,
        phone: form.phone,
        email: form.email || null,
        leadSource: form.leadSource || null,
        interestType: form.interestType,
        desiredPropertyType: form.desiredPropertyType || null,
        minPrice: asNumberOrNull(form.minPrice),
        maxPrice: asNumberOrNull(form.maxPrice),
        preferredCity: form.preferredCity || null,
        preferredNeighborhood: form.preferredNeighborhood || null,
        bedroomsNeeded: asNumberOrNull(form.bedroomsNeeded),
        status: mode === "edit" ? form.status : undefined,
        temperature: form.temperature,
        lastContactAt: form.lastContactAt ? new Date(form.lastContactAt).toISOString() : null,
        nextFollowUpAt: form.nextFollowUpAt ? new Date(form.nextFollowUpAt).toISOString() : null,
        notes: form.notes || null,
        budgetNotes: form.budgetNotes || null,
        financingNeeded: form.financingNeeded === "true",
        urgencyLevel: form.urgencyLevel
      };

      const endpoint = mode === "create" ? "/api/leads" : `/api/leads/${lead?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(endpoint, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const json = await response.json();
      if (!response.ok) throw new Error(json.error?.message ?? "Nao foi possivel salvar");

      if (json.warnings?.[0]?.message) {
        setWarning(json.warnings[0].message);
      }

      router.push(`/leads/${json.data.id}`);
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-bold text-slate-900">Informacoes do lead</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="text-sm text-slate-700">
            Nome completo
            <Input value={form.fullName} onChange={(e) => update("fullName", e.target.value)} required />
          </label>
          <label className="text-sm text-slate-700">
            Telefone
            <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} required />
          </label>
          <label className="text-sm text-slate-700">
            Email
            <Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Origem
            <Input value={form.leadSource} onChange={(e) => update("leadSource", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Interesse
            <Select value={form.interestType} onChange={(e) => update("interestType", e.target.value)}>
              {leadInterestTypes.map((item) => (
                <option key={item} value={item}>
                  {labels.leadInterestType[item]}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-sm text-slate-700">
            Tipo desejado
            <Select value={form.desiredPropertyType} onChange={(e) => update("desiredPropertyType", e.target.value)}>
              <option value="">Nao informado</option>
              {propertyTypes.map((item) => (
                <option key={item} value={item}>
                  {labels.propertyType[item]}
                </option>
              ))}
            </Select>
          </label>
          {mode === "edit" ? (
            <label className="text-sm text-slate-700">
              Status
              <Select value={form.status} onChange={(e) => update("status", e.target.value)}>
                {leadStatuses.map((item) => (
                  <option key={item} value={item}>
                    {labels.leadStatus[item]}
                  </option>
                ))}
              </Select>
            </label>
          ) : null}
          <label className="text-sm text-slate-700">
            Temperatura
            <Select value={form.temperature} onChange={(e) => update("temperature", e.target.value)}>
              {leadTemperatures.map((item) => (
                <option key={item} value={item}>
                  {labels.leadTemperature[item]}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-sm text-slate-700">
            Urgencia
            <Select value={form.urgencyLevel} onChange={(e) => update("urgencyLevel", e.target.value)}>
              {urgencyLevels.map((item) => (
                <option key={item} value={item}>
                  {labels.urgency[item]}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-sm text-slate-700">
            Financiamento necessario?
            <Select value={form.financingNeeded} onChange={(e) => update("financingNeeded", e.target.value)}>
              <option value="false">Nao</option>
              <option value="true">Sim</option>
            </Select>
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-bold text-slate-900">Preferencias e acompanhamento</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="text-sm text-slate-700">
            Preco minimo
            <Input type="number" min={0} step="0.01" value={form.minPrice} onChange={(e) => update("minPrice", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Preco maximo
            <Input type="number" min={0} step="0.01" value={form.maxPrice} onChange={(e) => update("maxPrice", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Quartos necessarios
            <Input type="number" min={0} value={form.bedroomsNeeded} onChange={(e) => update("bedroomsNeeded", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Cidade preferida
            <Input value={form.preferredCity} onChange={(e) => update("preferredCity", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Bairro preferido
            <Input value={form.preferredNeighborhood} onChange={(e) => update("preferredNeighborhood", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Ultimo contato
            <Input type="datetime-local" value={form.lastContactAt} onChange={(e) => update("lastContactAt", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Proximo follow-up
            <Input type="datetime-local" value={form.nextFollowUpAt} onChange={(e) => update("nextFollowUpAt", e.target.value)} />
          </label>
        </div>
        <label className="mt-3 block text-sm text-slate-700">
          Observacoes
          <Textarea value={form.notes} onChange={(e) => update("notes", e.target.value)} rows={3} />
        </label>
        <label className="mt-3 block text-sm text-slate-700">
          Observacoes de orcamento
          <Textarea value={form.budgetNotes} onChange={(e) => update("budgetNotes", e.target.value)} rows={2} />
        </label>
      </section>

      {warning ? <p className="text-sm font-medium text-warning-700">{warning}</p> : null}
      {error ? <p className="text-sm font-medium text-danger-700">{error}</p> : null}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Salvando..." : mode === "create" ? "Criar lead" : "Salvar alteracoes"}
        </Button>
      </div>
    </form>
  );
}
