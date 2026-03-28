import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  ready: "bg-green-100 text-green-800",
  "under-construction": "bg-amber-100 text-amber-800",
  upcoming: "bg-blue-100 text-blue-800",
  apartment: "bg-mint-100 text-mint-800",
  villa: "bg-purple-100 text-purple-800",
  plot: "bg-orange-100 text-orange-800",
};

export default function Badge({
  label,
  variant,
  className,
}: {
  label: string;
  variant?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block px-2.5 py-0.5 text-xs font-medium rounded-full",
        variant && statusColors[variant] ? statusColors[variant] : "bg-neutral-100 text-neutral-700",
        className
      )}
    >
      {label}
    </span>
  );
}
