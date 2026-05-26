"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  commissionTypes,
  labels,
  propertyStatuses,
  propertyTypes,
  transactionTypes
} from "@/lib/domain/client-enums";
import { Property } from "@/lib/domain/client-types";

function asNumberOrNull(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value.replace(",", "."));
  return Number.isNaN(parsed) ? null : parsed;
}

type PropertyFormProps = {
  mode: "create" | "edit";
  property?: Property;
};

export function PropertyForm({ mode, property }: PropertyFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const initial = useMemo(
    () => ({
      internalCode: property?.internalCode ?? "",
      title: property?.title ?? "",
      description: property?.description ?? "",
      transactionType: property?.transactionType ?? "sale",
      propertyType: property?.propertyType ?? "apartment",
      price: property?.price ? String(property.price) : "",
      commissionType: property?.commissionType ?? "",
      commissionValue: property?.commissionValue ? String(property.commissionValue) : "",
      condominiumFee: property?.condominiumFee ? String(property.condominiumFee) : "",
      iptu: property?.iptu ? String(property.iptu) : "",
      bedrooms: property?.bedrooms != null ? String(property.bedrooms) : "",
      bathrooms: property?.bathrooms != null ? String(property.bathrooms) : "",
      parkingSpots: property?.parkingSpots != null ? String(property.parkingSpots) : "",
      areaM2: property?.areaM2 ? String(property.areaM2) : "",
      city: property?.city ?? "",
      neighborhood: property?.neighborhood ?? "",
      street: property?.street ?? "",
      streetNumber: property?.streetNumber ?? "",
      state: property?.state ?? "",
      complement: property?.complement ?? "",
      zipCode: property?.zipCode ?? "",
      status: property?.status ?? "available",
      ownerName: property?.ownerName ?? "",
      ownerPhone: property?.ownerPhone ?? "",
      ownerEmail: property?.ownerEmail ?? "",
      notes: property?.notes ?? ""
    }),
    [property]
  );

  const [form, setForm] = useState(initial);

  function updateField(field: string, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value
    }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const payload = {
        internalCode: form.internalCode,
        title: form.title,
        description: form.description,
        transactionType: form.transactionType,
        propertyType: form.propertyType,
        price: Number(form.price),
        commissionType: form.commissionType || null,
        commissionValue: asNumberOrNull(form.commissionValue),
        condominiumFee: asNumberOrNull(form.condominiumFee),
        iptu: asNumberOrNull(form.iptu),
        bedrooms: asNumberOrNull(form.bedrooms),
        bathrooms: asNumberOrNull(form.bathrooms),
        parkingSpots: asNumberOrNull(form.parkingSpots),
        areaM2: asNumberOrNull(form.areaM2),
        city: form.city,
        neighborhood: form.neighborhood,
        street: form.street,
        streetNumber: form.streetNumber || null,
        state: form.state,
        complement: form.complement || null,
        zipCode: form.zipCode || null,
        status: form.status,
        ownerName: form.ownerName || null,
        ownerPhone: form.ownerPhone || null,
        ownerEmail: form.ownerEmail || null,
        notes: form.notes || null
      };

      const endpoint = mode === "create" ? "/api/properties" : `/api/properties/${property?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(endpoint, {
        method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.error?.message ?? "Nao foi possivel salvar");
      }

      setSuccess(mode === "create" ? "Imovel criado com sucesso" : "Imovel atualizado com sucesso");
      const id = json.data.id as string;
      router.push(`/properties/${id}`);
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
        <h2 className="mb-3 text-sm font-bold text-slate-900">Informacoes principais</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="text-sm text-slate-700">
            Codigo interno
            <Input value={form.internalCode} onChange={(e) => updateField("internalCode", e.target.value)} required />
          </label>
          <label className="text-sm text-slate-700">
            Titulo
            <Input value={form.title} onChange={(e) => updateField("title", e.target.value)} required />
          </label>
          <label className="text-sm text-slate-700">
            Tipo de transacao
            <Select value={form.transactionType} onChange={(e) => updateField("transactionType", e.target.value)}>
              {transactionTypes.map((item) => (
                <option key={item} value={item}>
                  {labels.transactionType[item]}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-sm text-slate-700">
            Tipo de imovel
            <Select value={form.propertyType} onChange={(e) => updateField("propertyType", e.target.value)}>
              {propertyTypes.map((item) => (
                <option key={item} value={item}>
                  {labels.propertyType[item]}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-sm text-slate-700">
            Preco
            <Input type="number" min={0} step="0.01" value={form.price} onChange={(e) => updateField("price", e.target.value)} required />
          </label>
          <label className="text-sm text-slate-700">
            Tipo de comissao
            <Select value={form.commissionType} onChange={(e) => updateField("commissionType", e.target.value)}>
              <option value="">Nao definir</option>
              {commissionTypes.map((item) => (
                <option key={item} value={item}>
                  {labels.commissionType[item]}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-sm text-slate-700">
            Valor da comissao
            <Input
              type="number"
              min={0}
              step="0.01"
              value={form.commissionValue}
              onChange={(e) => updateField("commissionValue", e.target.value)}
              placeholder={form.commissionType === "percentage" ? "Ex.: 6.0 (%)" : "Ex.: 15000.00"}
            />
          </label>
          <label className="text-sm text-slate-700">
            Status
            <Select value={form.status} onChange={(e) => updateField("status", e.target.value)}>
              {propertyStatuses.map((item) => (
                <option key={item} value={item}>
                  {labels.propertyStatus[item]}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <label className="mt-3 block text-sm text-slate-700">
          Descricao
          <Textarea value={form.description} onChange={(e) => updateField("description", e.target.value)} rows={4} required />
        </label>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-bold text-slate-900">Endereco</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="text-sm text-slate-700 md:col-span-2">
            Rua
            <Input value={form.street} onChange={(e) => updateField("street", e.target.value)} required />
          </label>
          <label className="text-sm text-slate-700">
            Numero
            <Input value={form.streetNumber} onChange={(e) => updateField("streetNumber", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Bairro
            <Input value={form.neighborhood} onChange={(e) => updateField("neighborhood", e.target.value)} required />
          </label>
          <label className="text-sm text-slate-700">
            Cidade
            <Input value={form.city} onChange={(e) => updateField("city", e.target.value)} required />
          </label>
          <label className="text-sm text-slate-700">
            UF
            <Input value={form.state} onChange={(e) => updateField("state", e.target.value.toUpperCase())} maxLength={2} required />
          </label>
          <label className="text-sm text-slate-700">
            CEP
            <Input value={form.zipCode} onChange={(e) => updateField("zipCode", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700 md:col-span-2">
            Complemento
            <Input value={form.complement} onChange={(e) => updateField("complement", e.target.value)} />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-bold text-slate-900">Detalhes e proprietario</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="text-sm text-slate-700">
            Condominio
            <Input type="number" min={0} step="0.01" value={form.condominiumFee} onChange={(e) => updateField("condominiumFee", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            IPTU
            <Input type="number" min={0} step="0.01" value={form.iptu} onChange={(e) => updateField("iptu", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Area m2
            <Input type="number" min={0} step="0.01" value={form.areaM2} onChange={(e) => updateField("areaM2", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Quartos
            <Input type="number" min={0} value={form.bedrooms} onChange={(e) => updateField("bedrooms", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Banheiros
            <Input type="number" min={0} value={form.bathrooms} onChange={(e) => updateField("bathrooms", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Vagas
            <Input type="number" min={0} value={form.parkingSpots} onChange={(e) => updateField("parkingSpots", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Nome do proprietario
            <Input value={form.ownerName} onChange={(e) => updateField("ownerName", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Telefone do proprietario
            <Input value={form.ownerPhone} onChange={(e) => updateField("ownerPhone", e.target.value)} />
          </label>
          <label className="text-sm text-slate-700">
            Email do proprietario
            <Input type="email" value={form.ownerEmail} onChange={(e) => updateField("ownerEmail", e.target.value)} />
          </label>
        </div>
        <label className="mt-3 block text-sm text-slate-700">
          Observacoes
          <Textarea value={form.notes} onChange={(e) => updateField("notes", e.target.value)} rows={3} />
        </label>
      </section>

      {error ? <p className="text-sm font-medium text-danger-700">{error}</p> : null}
      {success ? <p className="text-sm font-medium text-emerald-700">{success}</p> : null}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Salvando..." : mode === "create" ? "Criar imovel" : "Salvar alteracoes"}
        </Button>
      </div>
    </form>
  );
}
