import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday, startOfWeek, endOfWeek, addWeeks, subWeeks, addDays, subDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Printer } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import WeeklyPrintView from "./WeeklyPrintView";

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

const statusColors = {
  pending: "bg-amber-100 border-amber-300",
  confirmed: "bg-blue-100 border-blue-300",
  in_progress: "bg-purple-100 border-purple-300",
  ready: "bg-emerald-100 border-emerald-300",
  delivered: "bg-stone-100 border-stone-300",
  cancelled: "bg-red-100 border-red-300"
};

export default function CalendarView({ orders }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState("month");
  const [showPrintView, setShowPrintView] = useState(false);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const weekStart = startOfWeek(currentDate);
  const weekEnd = endOfWeek(currentDate);
  
  const days = viewMode === "month" 
    ? eachDayOfInterval({ start: monthStart, end: monthEnd })
    : viewMode === "week"
    ? eachDayOfInterval({ start: weekStart, end: weekEnd })
    : [currentDate];

  const getOrdersForDay = (day) => {
    return orders.filter(order => 
      order.pickup_date && isSameDay(new Date(order.pickup_date), day)
    );
  };

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Calculate leading empty days (only for month view)
  const leadingDays = viewMode === "month" ? monthStart.getDay() : 0;

  const navigatePrevious = () => {
    if (viewMode === "month") {
      setCurrentDate(subMonths(currentDate, 1));
    } else if (viewMode === "week") {
      setCurrentDate(subWeeks(currentDate, 1));
    } else {
      setCurrentDate(subDays(currentDate, 1));
    }
  };

  const navigateNext = () => {
    if (viewMode === "month") {
      setCurrentDate(addMonths(currentDate, 1));
    } else if (viewMode === "week") {
      setCurrentDate(addWeeks(currentDate, 1));
    } else {
      setCurrentDate(addDays(currentDate, 1));
    }
  };

  const handlePrint = () => {
    setShowPrintView(true);
    setTimeout(() => {
      window.print();
      setShowPrintView(false);
    }, 100);
  };

  return (
    <>
      {showPrintView && <WeeklyPrintView 
        orders={orders} 
        weekStart={viewMode === "day" ? currentDate : weekStart} 
        weekEnd={viewMode === "day" ? currentDate : weekEnd} 
      />}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-stone-100">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold text-stone-800">
            {viewMode === "month" 
              ? format(currentDate, "MMMM yyyy")
              : viewMode === "week"
              ? `Week of ${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d, yyyy")}`
              : format(currentDate, "EEEE, MMMM d, yyyy")
            }
          </h2>
          <Tabs value={viewMode} onValueChange={setViewMode}>
            <TabsList className="bg-stone-100">
              <TabsTrigger value="month">Month</TabsTrigger>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="day">Day</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="flex gap-2">
          {(viewMode === "week" || viewMode === "day") && (
            <Button
              variant="outline"
              onClick={handlePrint}
              className="border-stone-200 hover:bg-stone-50"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            onClick={navigatePrevious}
            className="border-stone-200 hover:bg-stone-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            onClick={() => setCurrentDate(new Date())}
            className="border-stone-200 hover:bg-stone-50 text-sm"
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={navigateNext}
            className="border-stone-200 hover:bg-stone-50"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-4">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 mb-2">
          {weekDays.map(day => (
            <div key={day} className="text-center text-sm font-medium text-stone-500 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className={`grid ${viewMode === "day" ? "grid-cols-1" : "grid-cols-7"} gap-1`}>
          {/* Empty cells for days before month starts */}
          {Array.from({ length: leadingDays }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[100px]" />
          ))}

          {/* Actual days */}
          {days.map(day => {
            const dayOrders = getOrdersForDay(day);
            const hasOrders = dayOrders.length > 0;
            const maxOrders = viewMode === "day" ? 50 : viewMode === "week" ? 10 : 3;

            return (
              <motion.div
                key={day.toISOString()}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`${viewMode === "day" ? "min-h-[400px]" : viewMode === "week" ? "min-h-[200px]" : "min-h-[100px]"} p-2 rounded-xl border transition-colors ${
                  isToday(day) 
                    ? "bg-rose-50 border-rose-200" 
                    : hasOrders 
                      ? "bg-stone-50 border-stone-200 hover:border-rose-200" 
                      : "border-transparent hover:bg-stone-50"
                }`}
              >
                <div className={`text-sm font-medium mb-1 ${
                  isToday(day) ? "text-rose-600" : "text-stone-700"
                }`}>
                  {viewMode === "day" ? format(day, "EEEE, MMMM d, yyyy") : viewMode === "week" ? format(day, "EEE, MMM d") : format(day, "d")}
                </div>

                <div className="space-y-1">
                  <AnimatePresence>
                    {dayOrders.slice(0, maxOrders).map(order => (
                      <Link 
                        key={order.id} 
                        to={createPageUrl("OrderDetails") + `?id=${order.id}`}
                      >
                        <motion.div
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className={`text-xs p-1.5 rounded-lg border cursor-pointer hover:scale-105 transition-transform ${statusColors[order.status]}`}
                        >
                          <span className="mr-1">{dessertEmojis[order.dessert_type]}</span>
                          <span className="truncate">{order.customer_name}</span>
                        </motion.div>
                      </Link>
                    ))}
                    {dayOrders.length > maxOrders && (
                      <div className="text-xs text-stone-500 text-center">
                        +{dayOrders.length - maxOrders} more
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
    </>
  );
}