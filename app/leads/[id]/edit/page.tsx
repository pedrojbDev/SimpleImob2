"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { LeadForm } from "@/components/forms/lead-form";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Lead } from "@/lib/domain/client-types";

export default function EditLeadPage() {
  const params = useParams<{ id: string }>();
  const [lead, setLead] = useState<Lead | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const response = await fetch(`/api/leads/${params.id}`, { credentials: "include" });
      const json = await response.json();
      if (!response.ok) {
        setError(json.error?.message ?? "Erro ao carregar lead");
        return;
      }
      setLead(json.data);
    }

    if (params.id) {
      load();
    }
  }, [params.id]);

  if (error) {
    return <Card className="text-danger-700">{error}</Card>;
  }

  if (!lead) {
    return <Card>Carregando...</Card>;
  }

  return (
    <div>
      <PageHeader title="Editar lead" description={lead.fullName} />
      <LeadForm mode="edit" lead={lead} />
    </div>
  );
}
