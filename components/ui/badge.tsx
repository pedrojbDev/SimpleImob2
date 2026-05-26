import { cn } from "@/lib/utils/cn";

export function Badge({
  children,
  tone = "default"
}: {
  children: React.ReactNode;
  tone?: "default" | "success" | "warning" | "danger";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold",
        tone === "default" && "bg-slate-100 text-slate-700",
        tone === "success" && "bg-emerald-100 text-emerald-700",
        tone === "warning" && "bg-warning-100 text-warning-700",
        tone === "danger" && "bg-danger-100 text-danger-700"
      )}
    >
      {children}
    </span>
  );
}
