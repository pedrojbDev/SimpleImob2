"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PropertyForm } from "@/components/forms/property-form";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Property } from "@/lib/domain/client-types";

export default function EditPropertyPage() {
  const params = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const response = await fetch(`/api/properties/${params.id}`, { credentials: "include" });
      const json = await response.json();
      if (!response.ok) {
        setError(json.error?.message ?? "Erro ao carregar imovel");
        return;
      }
      setProperty(json.data);
    }

    if (params.id) {
      load();
    }
  }, [params.id]);

  if (error) {
    return <Card className="text-danger-700">{error}</Card>;
  }

  if (!property) {
    return <Card>Carregando...</Card>;
  }

  return (
    <div>
      <PageHeader title="Editar imovel" description={property.title} />
      <PropertyForm mode="edit" property={property} />
    </div>
  );
}
