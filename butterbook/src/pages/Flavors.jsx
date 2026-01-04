import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Flavors() {
  const [editingFlavor, setEditingFlavor] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", is_active: true });
  const queryClient = useQueryClient();

  const { data: flavors = [], isLoading } = useQuery({
    queryKey: ["flavors"],
    queryFn: () => base44.entities.Flavor.list("sort_order")
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Flavor.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["flavors"] });
      setShowForm(false);
      setFormData({ name: "", is_active: true });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Flavor.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["flavors"] });
      setEditingFlavor(null);
      setShowForm(false);
      setFormData({ name: "", is_active: true });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Flavor.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["flavors"] });
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingFlavor) {
      updateMutation.mutate({ id: editingFlavor.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (flavor) => {
    setEditingFlavor(flavor);
    setFormData({ name: flavor.name, is_active: flavor.is_active });
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingFlavor(null);
    setShowForm(false);
    setFormData({ name: "", is_active: true });
  };

  const toggleActive = (flavor) => {
    updateMutation.mutate({
      id: flavor.id,
      data: { is_active: !flavor.is_active }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-rose-50/30 to-amber-50/20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-stone-800">Flavor Options</h1>
            <p className="text-stone-500 mt-1">Manage available flavors for orders</p>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-teal-500 hover:bg-emerald-400"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Flavor
          </Button>
        </motion.div>

        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 mb-6"
          >
            <h3 className="text-lg font-semibold text-stone-800 mb-4">
              {editingFlavor ? "Edit Flavor" : "New Flavor"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Flavor Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Chocolate, Vanilla"
                  required
                  className="border-stone-200"
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
                <Label>Active</Label>
              </div>
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  className="border-stone-200"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="bg-teal-500 hover:bg-emerald-400"
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {editingFlavor ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </motion.div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-rose-400" />
          </div>
        ) : flavors.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🍰</div>
            <h3 className="text-xl font-semibold text-stone-700 mb-2">No flavors yet</h3>
            <p className="text-stone-500">Add your first flavor to get started</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
            {flavors.map((flavor, index) => (
              <motion.div
                key={flavor.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 border-b border-stone-100 last:border-b-0"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={flavor.is_active}
                      onCheckedChange={() => toggleActive(flavor)}
                    />
                  </div>
                  <div>
                    <p className={`font-medium ${!flavor.is_active ? "text-stone-400" : "text-stone-800"}`}>
                      {flavor.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(flavor)}
                    className="text-stone-400 hover:text-stone-600"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-stone-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete flavor?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently remove "{flavor.name}" from your flavor options.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteMutation.mutate(flavor.id)}
                          className="bg-red-500 hover:bg-red-600"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}