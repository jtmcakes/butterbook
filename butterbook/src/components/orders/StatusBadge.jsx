import { Badge } from "@/components/ui/badge";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100",
  in_progress: "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100",
  ready: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
  delivered: "bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200",
  cancelled: "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
};

export default function StatusBadge({ status, onClick, className = "" }) {
  return (
    <Badge
      variant="outline"
      className={`${statusStyles[status]} capitalize font-medium cursor-pointer transition-colors ${className}`}
      onClick={onClick}
    >
      {status?.replace("_", " ")}
    </Badge>
  );
}