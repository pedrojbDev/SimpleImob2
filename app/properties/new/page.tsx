import { PageHeader } from "@/components/ui/page-header";
import { PropertyForm } from "@/components/forms/property-form";

export default function NewPropertyPage() {
  return (
    <div>
      <PageHeader title="Novo imovel" description="Cadastre um novo imovel" />
      <PropertyForm mode="create" />
    </div>
  );
}
