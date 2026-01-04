import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Plus, Search, Loader2, DollarSign } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import PriceItemCard from "@/components/pricing/PriceItemCard";
import PriceItemForm from "@/components/pricing/PriceItemForm";

export default function PriceList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["priceItems"],
    queryFn: () => base44.entities.PriceItem.list("-created_date")
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PriceItem.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["priceItems"] });
      setShowForm(false);
      setEditingItem(null);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PriceItem.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["priceItems"] });
      setShowForm(false);
      setEditingItem(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PriceItem.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["priceItems"] });
      setDeletingItem(null);
    }
  });

  const handleSubmit = (data) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingItem(null);
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === "all" || item.dessert_type === typeFilter;
    return matchesSearch && matchesType;
  });

  const activeItems = filteredItems.filter(item => item.is_active);
  const inactiveItems = filteredItems.filter(item => !item.is_active);

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-rose-50/30 to-amber-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-stone-800">Price List 💰</h1>
            <p className="text-stone-500 mt-1">Manage your dessert pricing</p>
          </div>
          <Button
            onClick={() => {
              setEditingItem(null);
              setShowForm(!showForm);
            }}
            className="bg-teal-500 hover:bg-emerald-400 text-white shadow-lg shadow-rose-200"
          >
            <Plus className="w-5 h-5 mr-2" />
            {showForm ? "Cancel" : "Add Price Item"}
          </Button>
        </motion.div>

        {/* Form */}
        <AnimatePresence>
          {showForm && (
            <div className="mb-8">
              <PriceItemForm
                item={editingItem}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                isLoading={createMutation.isPending || updateMutation.isPending}
              />
            </div>
          )}
        </AnimatePresence>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-stone-100 mb-6"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <Input
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-stone-200"
              />
            </div>
            <Tabs value={typeFilter} onValueChange={setTypeFilter}>
              <TabsList className="bg-stone-100">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="cake">Cakes</TabsTrigger>
                <TabsTrigger value="cupcakes">Cupcakes</TabsTrigger>
                <TabsTrigger value="cookies">Cookies</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </motion.div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-rose-400" />
          </div>
        ) : filteredItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="text-6xl mb-4">💰</div>
            <h3 className="text-xl font-semibold text-stone-700 mb-2">
              No items found
            </h3>
            <p className="text-stone-500 mb-6">
              {searchQuery || typeFilter !== "all"
                ? "Try adjusting your filters"
                : "Add your first price item to get started"}
            </p>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-teal-500 hover:bg-emerald-400"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Price Item
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-8">
            {/* Active Items */}
            {activeItems.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-stone-800 mb-4">
                  Active Items ({activeItems.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeItems.map((item, index) => (
                    <PriceItemCard
                      key={item.id}
                      item={item}
                      index={index}
                      onEdit={handleEdit}
                      onDelete={setDeletingItem}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Inactive Items */}
            {inactiveItems.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-stone-500 mb-4">
                  Inactive Items ({inactiveItems.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {inactiveItems.map((item, index) => (
                    <PriceItemCard
                      key={item.id}
                      item={item}
                      index={index}
                      onEdit={handleEdit}
                      onDelete={setDeletingItem}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Delete Confirmation */}
        <AlertDialog open={!!deletingItem} onOpenChange={() => setDeletingItem(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this price item?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove "{deletingItem?.name}" from your price list.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteMutation.mutate(deletingItem?.id)}
                className="bg-red-500 hover:bg-emerald-400"
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Delete"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}