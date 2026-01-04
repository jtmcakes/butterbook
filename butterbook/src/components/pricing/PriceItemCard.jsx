import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Users } from "lucide-react";

const dessertEmojis = {
  cake: "🎂",
  cupcakes: "🧁",
  cookies: "🍪",
  pie: "🥧",
  pastries: "🥐",
  macarons: "🍬",
  cheesecake: "🍰",
  tart: "🥮",
  custom: "✨"
};

export default function PriceItemCard({ item, onEdit, onDelete, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-2xl p-5 shadow-sm border border-stone-100 hover:shadow-lg hover:border-rose-100 transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{dessertEmojis[item.dessert_type] || "🍰"}</div>
          <div>
            <h3 className="font-semibold text-stone-800">{item.name}</h3>
            <Badge variant="outline" className="capitalize text-xs mt-1 border-stone-200">
              {item.dessert_type}
            </Badge>
          </div>
        </div>
        {!item.is_active && (
          <Badge variant="outline" className="bg-stone-50 text-stone-500 border-stone-200">
            Inactive
          </Badge>
        )}
      </div>

      {item.description && (
        <p className="text-sm text-stone-600 mb-3">{item.description}</p>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-stone-100">
        <div>
          <div className="text-2xl font-bold text-rose-600">
            ${item.base_price?.toFixed(2)}
          </div>
          {item.serves && (
            <div className="flex items-center gap-1 text-xs text-stone-500 mt-1">
              <Users className="w-3 h-3" />
              {item.serves}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(item)}
            className="text-stone-600 hover:text-stone-800 hover:bg-stone-100"
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(item)}
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}