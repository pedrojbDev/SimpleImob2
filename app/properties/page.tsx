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
import { labels, propertyStatuses } from "@/lib/domain/client-enums";
import { Property } from "@/lib/domain/client-types";

export default function PropertiesPage() {
  const [items, setItems] = useState<Property[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", "1");
    params.set("pageSize", "50");
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (includeInactive) params.set("includeInactive", "true");
    return params.toString();
  }, [search, status, includeInactive]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/properties?${query}`, { credentials: "include" });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error?.message ?? "Erro ao carregar imoveis");
      setItems(json.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Erro ao carregar imoveis");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  async function archive(propertyId: string) {
    await fetch(`/api/properties/${propertyId}/archive`, {
      method: "POST",
      credentials: "include"
    });
    await load();
  }

  async function restore(propertyId: string) {
    await fetch(`/api/properties/${propertyId}/restore`, {
      method: "POST",
      credentials: "include"
    });
    await load();
  }

  return (
    <div>
      <PageHeader
        title="Imoveis"
        description="Gerencie seu portifolio com filtros rapidos"
        actions={
          <Link href="/properties/new">
            <Button>Novo imovel</Button>
          </Link>
        }
      />

      <Card className="mb-4">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
          <Input placeholder="Buscar por titulo, codigo, cidade..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos os status</option>
            {propertyStatuses.map((item) => (
              <option key={item} value={item}>
                {labels.propertyStatus[item]}
              </option>
            ))}
          </Select>
          <Button type="button" variant={includeInactive ? "primary" : "secondary"} onClick={() => setIncludeInactive((prev) => !prev)}>
            {includeInactive ? "Ocultar inativos" : "Mostrar inativos"}
          </Button>
          <Button type="button" variant="secondary" onClick={load}>
            Atualizar
          </Button>
        </div>
      </Card>

      {error ? <Card className="mb-4 text-danger-700">{error}</Card> : null}
      {loading ? <Card>Carregando...</Card> : null}

      {!loading && items.length === 0 ? <EmptyState title="Nenhum imovel encontrado" description="Cadastre seu primeiro imovel para comecar." /> : null}

      <div className="space-y-3 md:hidden">
        {items.map((item) => (
          <Card key={item.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link href={`/properties/${item.id}`} className="text-base font-semibold text-slate-900">
                  {item.title}
                </Link>
                <p className="text-sm text-slate-500">{item.city} - {item.neighborhood}</p>
                <p className="text-sm font-medium">R$ {Number(item.price).toLocaleString("pt-BR")}</p>
              </div>
              <Badge tone={item.archivedAt ? "warning" : "default"}>{item.archivedAt ? "Arquivado" : labels.propertyStatus[item.status]}</Badge>
            </div>
            <div className="mt-3 flex gap-2">
              <Link href={`/properties/${item.id}`}><Button variant="secondary">Detalhes</Button></Link>
              {item.archivedAt ? (
                <Button type="button" onClick={() => restore(item.id)}>Restaurar</Button>
              ) : (
                <Button type="button" variant="danger" onClick={() => archive(item.id)}>Arquivar</Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Card className="hidden md:block">
        <table className="w-full table-auto text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2">Codigo</th>
              <th className="py-2">Imovel</th>
              <th className="py-2">Localizacao</th>
              <th className="py-2">Preco</th>
              <th className="py-2">Status</th>
              <th className="py-2">Acoes</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-slate-100">
                <td className="py-2">{item.internalCode}</td>
                <td className="py-2"><Link href={`/properties/${item.id}`} className="font-semibold">{item.title}</Link></td>
                <td className="py-2">{item.city} - {item.neighborhood}</td>
                <td className="py-2">R$ {Number(item.price).toLocaleString("pt-BR")}</td>
                <td className="py-2">{item.archivedAt ? "Arquivado" : labels.propertyStatus[item.status]}</td>
                <td className="py-2">
                  <div className="flex gap-2">
                    <Link href={`/properties/${item.id}/edit`}><Button variant="secondary">Editar</Button></Link>
                    {item.archivedAt ? (
                      <Button type="button" onClick={() => restore(item.id)}>Restaurar</Button>
                    ) : (
                      <Button type="button" variant="danger" onClick={() => archive(item.id)}>Arquivar</Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
