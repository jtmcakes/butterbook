import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Phone, User, ChevronRight, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-purple-50 text-purple-700 border-purple-200",
  ready: "bg-emerald-50 text-emerald-700 border-emerald-200",
  delivered: "bg-stone-100 text-stone-600 border-stone-200",
  cancelled: "bg-red-50 text-red-600 border-red-200"
};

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

export default function OrderCard({ order, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-2xl p-5 shadow-sm border border-stone-100 hover:shadow-lg hover:border-rose-100 transition-all duration-300 group">

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl">
            {dessertEmojis[order.dessert_type] || "🍰"}
          </div>
          <div>
            <h3 className="font-semibold text-stone-800 capitalize">
              {order.dessert_type}
              {order.flavor && <span className="text-stone-500 font-normal"> • {order.flavor}</span>}
            </h3>
            <p className="text-sm text-stone-500">{order.size}</p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`${statusStyles[order.status]} capitalize font-medium`}>

          {order.status?.replace("_", " ")}
        </Badge>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-stone-600">
          <User className="w-4 h-4 text-stone-400" />
          <span className="text-sm">{order.customer_name}</span>
        </div>
        <div className="flex items-center gap-2 text-stone-600">
          <Calendar className="w-4 h-4 text-stone-400" />
          <span className="text-sm">
            {order.pickup_date ? format(new Date(order.pickup_date), "EEE, MMM d, yyyy") : "No date set"}
          </span>
        </div>
        {order.pickup_time &&
        <div className="flex items-center gap-2 text-stone-600">
            <Clock className="w-4 h-4 text-stone-400" />
            <span className="text-sm">{order.pickup_time}</span>
          </div>
        }
      </div>

      {order.priority === "rush" &&
      <div className="flex items-center gap-1 text-rose-500 text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" />
          Rush Order
        </div>
      }

      <div className="flex items-center justify-between pt-4 border-t border-stone-100">
        <div className="text-lg font-semibold text-stone-800">
          {order.price ? `$${order.price.toFixed(2)}` : "TBD"}
        </div>
        <Link to={createPageUrl("OrderDetails") + `?id=${order.id}`}>
          <Button
            variant="ghost"
            size="sm" className="text-teal-500 px-3 text-xs font-medium rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 h-8 hover:text-teal-700 hover:bg-teal-50 group-hover:translate-x-1 transition-transform">


            View Details
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </Link>
      </div>
    </motion.div>);

}