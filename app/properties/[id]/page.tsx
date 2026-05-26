"use client";

import Link from "next/link";
import Image from "next/image";
import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { labels } from "@/lib/domain/client-enums";
import { LeadPropertyMatch, Property, PropertyImage, Task } from "@/lib/domain/client-types";
import { calculateCommissionAmount } from "@/lib/utils/commission";

type PropertyDetailResponse = Property & {
  images: PropertyImage[];
  matches: LeadPropertyMatch[];
  tasks: Task[];
};

export default function PropertyDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<PropertyDetailResponse | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch(`/api/properties/${params.id}`, { credentials: "include" });
    const json = await response.json();
    if (!response.ok) {
      setError(json.error?.message ?? "Erro ao carregar imovel");
      return;
    }
    setItem(json.data);
  }, [params.id]);

  useEffect(() => {
    if (params.id) {
      load();
    }
  }, [params.id, load]);

  async function onArchive() {
    await fetch(`/api/properties/${params.id}/archive`, { method: "POST", credentials: "include" });
    await load();
  }

  async function onRestore() {
    await fetch(`/api/properties/${params.id}/restore`, { method: "POST", credentials: "include" });
    await load();
  }

  async function onUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`/api/properties/${params.id}/images`, {
      method: "POST",
      credentials: "include",
      body: formData
    });
    const json = await response.json();

    if (!response.ok) {
      setError(json.error?.message ?? "Erro ao enviar imagem");
      setUploading(false);
      return;
    }

    setFile(null);
    await load();
    setUploading(false);
  }

  async function deleteImage(imageId: string) {
    await fetch(`/api/properties/${params.id}/images/${imageId}`, {
      method: "DELETE",
      credentials: "include"
    });
    await load();
  }

  if (!item) {
    return <Card>Carregando...</Card>;
  }

  const estimatedCommission = calculateCommissionAmount({
    price: item.price,
    commissionType: item.commissionType ?? null,
    commissionValue: item.commissionValue ?? null
  });

  return (
    <div>
      <PageHeader
        title={item.title}
        description={`${item.city} - ${item.neighborhood}`}
        actions={
          <>
            <Link href={`/properties/${item.id}/edit`}>
              <Button variant="secondary">Editar</Button>
            </Link>
            {item.archivedAt ? (
              <Button onClick={onRestore}>Restaurar</Button>
            ) : (
              <Button variant="danger" onClick={onArchive}>Arquivar</Button>
            )}
          </>
        }
      />

      {error ? <Card className="mb-3 text-danger-700">{error}</Card> : null}

      <div className="grid gap-3 md:grid-cols-3">
        <Card className="md:col-span-2">
          <div className="flex items-center gap-2">
            <Badge>{labels.propertyStatus[item.status]}</Badge>
            <Badge>{labels.transactionType[item.transactionType]}</Badge>
            <Badge>{labels.propertyType[item.propertyType]}</Badge>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">R$ {Number(item.price).toLocaleString("pt-BR")}</p>
          <p className="text-sm font-medium text-emerald-700">
            Comissao estimada: R$ {estimatedCommission.toLocaleString("pt-BR")}
            {item.commissionType === "percentage" && item.commissionValue != null
              ? ` (${Number(item.commissionValue).toLocaleString("pt-BR")}%)`
              : item.commissionType === "fixed" && item.commissionValue != null
                ? " (valor fixo)"
                : " (nao definida)"}
          </p>
          <p className="mt-2 text-sm text-slate-600">{item.description}</p>
          <p className="mt-3 text-sm text-slate-600">
            {item.street}, {item.streetNumber || "s/n"} - {item.neighborhood}, {item.city}/{item.state}
          </p>
          <p className="text-sm text-slate-600">CEP: {item.zipCode || "Nao informado"}</p>
        </Card>

        <Card>
          <p className="text-sm font-semibold">Acoes rapidas</p>
          <div className="mt-2 space-y-2">
            <Button variant="secondary" className="w-full" onClick={() => router.push(`/properties/${item.id}/edit`)}>
              Editar dados
            </Button>
            <Button variant="secondary" className="w-full" onClick={load}>
              Atualizar tela
            </Button>
          </div>
        </Card>
      </div>

      <Card className="mt-3">
        <p className="text-sm font-semibold">Imagens do imovel</p>
        <form onSubmit={onUpload} className="mt-2 flex flex-col gap-2 md:flex-row md:items-center">
          <Input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null)} />
          <Button type="submit" disabled={uploading || !file}>{uploading ? "Enviando..." : "Enviar imagem"}</Button>
        </form>

        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          {item.images?.map((image) => (
            <div key={image.id} className="rounded-lg border border-slate-200 p-2">
              <Image
                src={image.imageUrl}
                alt="Imagem do imovel"
                className="h-28 w-full rounded object-cover"
                width={320}
                height={112}
              />
              <Button className="mt-2 w-full" variant="danger" onClick={() => deleteImage(image.id)}>
                Excluir
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-3">
        <p className="text-sm font-semibold">Leads compativeis</p>
        <div className="mt-2 space-y-2">
          {item.matches?.length ? (
            item.matches.map((match) => (
              <div key={match.id} className="rounded-lg border border-slate-200 p-3">
                <p className="text-sm font-semibold">{match.lead?.fullName} - Score {match.matchScore}</p>
                <p className="text-xs text-slate-500">{match.matchReason}</p>
                {match.lead?.id ? <Link href={`/leads/${match.lead.id}`} className="text-xs text-brand-700">Ver lead</Link> : null}
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">Nenhuma compatibilidade calculada ainda.</p>
          )}
        </div>
      </Card>

      <Card className="mt-3">
        <p className="text-sm font-semibold">Tarefas relacionadas</p>
        <div className="mt-2 space-y-2">
          {item.tasks?.length ? (
            item.tasks.map((task) => (
              <div key={task.id} className="rounded-lg border border-slate-200 p-2 text-sm">
                <p className="font-medium">{task.title}</p>
                <p className="text-slate-500">Vencimento: {new Date(task.dueAt).toLocaleString("pt-BR")}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">Sem tarefas para este imovel.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
