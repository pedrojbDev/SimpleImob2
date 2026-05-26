import { LeadForm } from "@/components/forms/lead-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewLeadPage() {
  return (
    <div>
      <PageHeader title="Novo lead" description="Cadastre um novo contato" />
      <LeadForm mode="create" />
    </div>
  );
}
