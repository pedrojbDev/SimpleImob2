import { Card } from "@/components/ui/card";

export function ErrorState({ message }: { message: string }) {
  return (
    <Card className="border-danger-100 bg-danger-100/30">
      <p className="text-sm font-semibold text-danger-700">{message}</p>
    </Card>
  );
}
