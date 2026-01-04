import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus, Search, Calendar as CalendarIcon, LayoutGrid,
  ClipboardList, Clock, CheckCircle2, Loader2, DollarSign } from
"lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, isToday, isTomorrow, isThisWeek } from "date-fns";
import StatsCard from "@/components/orders/StatsCard";
import OrderCard from "@/components/orders/OrderCard";
import CalendarView from "@/components/orders/CalendarView";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [view, setView] = useState("grid");

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: () => base44.entities.Order.list("-created_date")
  });

  // Calculate stats
  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    inProgress: orders.filter((o) => o.status === "in_progress").length,
    ready: orders.filter((o) => o.status === "ready").length,
    todayPickups: orders.filter((o) => o.pickup_date && isToday(new Date(o.pickup_date))).length,
    revenue: orders.reduce((sum, o) => sum + (o.price || 0), 0)
  };

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.dessert_type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.flavor?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Sort by pickup date, prioritizing upcoming orders
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    if (!a.pickup_date) return 1;
    if (!b.pickup_date) return -1;
    return new Date(a.pickup_date) - new Date(b.pickup_date);
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-rose-50/30 to-amber-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">

          <div>
            <h1 className="text-3xl font-bold text-stone-800">
              Sweet Orders ✨
            </h1>
            <p className="text-stone-500 mt-1">
              {format(new Date(), "EEEE, MMMM d, yyyy")}
            </p>
          </div>
          <Link to={createPageUrl("NewOrder")}>
            <Button className="bg-teal-500 text-white px-4 py-2 text-sm font-medium rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 h-9 hover:bg-emerald-400 shadow-lg shadow-rose-200 hover:shadow-xl transition-all">
              <Plus className="w-5 h-5 mr-2" />
              New Order
            </Button>
          </Link>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Today's Pickups"
            value={stats.todayPickups}
            icon={Clock}
            color="bg-rose-500" />

          <StatsCard
            title="Pending"
            value={stats.pending}
            icon={ClipboardList}
            color="bg-amber-500" />

          <StatsCard
            title="In Progress"
            value={stats.inProgress}
            icon={Loader2}
            color="bg-purple-500" />

          <StatsCard
            title="Revenue"
            value={`$${stats.revenue.toFixed(0)}`}
            icon={DollarSign}
            color="bg-emerald-500" />

        </div>

        {/* Filters & View Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-stone-100 mb-6">

          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <Input
                  placeholder="Search orders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-stone-200 w-full sm:w-64" />

              </div>
              <Tabs value={statusFilter} onValueChange={setStatusFilter}>
                <TabsList className="bg-stone-100">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="in_progress">In Progress</TabsTrigger>
                  <TabsTrigger value="ready">Ready</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="flex gap-2">
              <Button
                variant={view === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setView("grid")} className="bg-teal-100 text-primary-foreground text-sm font-medium rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 shadow h-9 w-9 hover:bg-emerald-400">


                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={view === "calendar" ? "default" : "outline"}
                size="icon"
                onClick={() => setView("calendar")}
                className={view === "calendar" ? "bg-teal-500 hover:bg-emerald-400" : "border-stone-200"}>

                <CalendarIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Content */}
        {isLoading ?
        <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-rose-400" />
          </div> :
        view === "calendar" ?
        <CalendarView orders={filteredOrders} /> :

        <AnimatePresence mode="wait">
            {sortedOrders.length === 0 ?
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20">

                <div className="text-6xl mb-4">🧁</div>
                <h3 className="text-xl font-semibold text-stone-700 mb-2">
                  No orders found
                </h3>
                <p className="text-stone-500 mb-6">
                  {searchQuery || statusFilter !== "all" ?
              "Try adjusting your filters" :
              "Create your first order to get started"}
                </p>
                <Link to={createPageUrl("NewOrder")}>
                  <Button className="bg-teal-500 hover:bg-emerald-400">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Order
                  </Button>
                </Link>
              </motion.div> :

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sortedOrders.map((order, index) =>
            <OrderCard key={order.id} order={order} index={index} />
            )}
              </div>
          }
          </AnimatePresence>
        }
      </div>
    </div>);

}