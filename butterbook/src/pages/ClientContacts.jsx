import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, User, Phone, Mail, ShoppingBag, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function ClientContacts() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: () => base44.entities.Order.list("-created_date")
  });

  // Extract unique customers from orders
  const customers = orders.reduce((acc, order) => {
    const email = order.customer_email || order.customer_name;
    if (!acc[email]) {
      acc[email] = {
        name: order.customer_name,
        email: order.customer_email,
        phone: order.customer_phone,
        orderCount: 0,
        totalSpent: 0,
        lastOrderDate: order.created_date
      };
    }
    acc[email].orderCount++;
    acc[email].totalSpent += order.price || 0;
    if (new Date(order.created_date) > new Date(acc[email].lastOrderDate)) {
      acc[email].lastOrderDate = order.created_date;
    }
    return acc;
  }, {});

  const customerList = Object.values(customers).filter(customer => {
    const searchLower = searchQuery.toLowerCase();
    return (
      customer.name?.toLowerCase().includes(searchLower) ||
      customer.email?.toLowerCase().includes(searchLower) ||
      customer.phone?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-rose-50/30 to-amber-50/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-stone-800 mb-2">
            Client Contacts 👥
          </h1>
          <p className="text-stone-500">
            Manage your customer contact information
          </p>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-stone-100 mb-6"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <Input
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 border-stone-200"
            />
          </div>
        </motion.div>

        {/* Customer List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-rose-400" />
          </div>
        ) : customerList.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="text-6xl mb-4">👤</div>
            <h3 className="text-xl font-semibold text-stone-700 mb-2">
              No contacts found
            </h3>
            <p className="text-stone-500">
              {searchQuery ? "Try adjusting your search" : "Contacts will appear here as you create orders"}
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {customerList.map((customer, index) => (
              <motion.div
                key={customer.email || customer.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-white hover:shadow-lg transition-shadow duration-300">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <div className="p-2 bg-teal-100 rounded-lg">
                        <User className="w-4 h-4 text-teal-600" />
                      </div>
                      {customer.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {customer.email && (
                      <div className="flex items-center gap-2 text-sm text-stone-600">
                        <Mail className="w-4 h-4 text-stone-400" />
                        <a href={`mailto:${customer.email}`} className="hover:text-teal-600">
                          {customer.email}
                        </a>
                      </div>
                    )}
                    {customer.phone && (
                      <div className="flex items-center gap-2 text-sm text-stone-600">
                        <Phone className="w-4 h-4 text-stone-400" />
                        <a href={`tel:${customer.phone}`} className="hover:text-teal-600">
                          {customer.phone}
                        </a>
                      </div>
                    )}
                    <div className="pt-3 border-t border-stone-100">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 text-stone-600">
                          <ShoppingBag className="w-4 h-4 text-stone-400" />
                          <span>{customer.orderCount} orders</span>
                        </div>
                        <div className="font-semibold text-teal-600">
                          ${customer.totalSpent.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}