import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const dessertTypes = [
  { value: "cake", label: "Cake 🎂" },
  { value: "cupcakes", label: "Cupcakes 🧁" },
  { value: "cookies", label: "Cookies 🍪" },
  { value: "pie", label: "Pie 🥧" },
  { value: "pastries", label: "Pastries 🥐" },
  { value: "macarons", label: "Macarons 🍬" },
  { value: "cheesecake", label: "Cheesecake 🍰" },
  { value: "tart", label: "Tart 🥮" },
  { value: "custom", label: "Custom ✨" }
];

export default function PriceItemForm({ item, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    dessert_type: "cake",
    description: "",
    base_price: "",
    serves: "",
    is_active: true
  });

  useEffect(() => {
    if (item) {
      setFormData({
        ...item,
        base_price: item.base_price || ""
      });
    }
  }, [item]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      category: formData.dessert_type,
      base_price: formData.base_price ? parseFloat(formData.base_price) : null
    };
    onSubmit(submitData);
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="name">Item Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="e.g., 8-inch Chocolate Cake"
            required
            className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
          />
        </div>

        <div className="space-y-2">
          <Label>Category (Dessert Type) *</Label>
          <Select 
            value={formData.dessert_type} 
            onValueChange={(v) => {
              handleChange("dessert_type", v);
              handleChange("category", v);
            }}
          >
            <SelectTrigger className="border-stone-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {dessertTypes.map(type => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="base_price">Base Price ($) *</Label>
          <Input
            id="base_price"
            type="number"
            step="0.01"
            min="0"
            value={formData.base_price}
            onChange={(e) => handleChange("base_price", e.target.value)}
            placeholder="0.00"
            required
            className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="serves">Serves</Label>
          <Input
            id="serves"
            value={formData.serves}
            onChange={(e) => handleChange("serves", e.target.value)}
            placeholder="e.g., 8-10 people"
            className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Describe the item..."
            rows={3}
            className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
          />
        </div>

        <div className="flex items-center justify-between md:col-span-2 p-4 bg-stone-50 rounded-lg">
          <Label htmlFor="is_active" className="cursor-pointer">Active (Available for orders)</Label>
          <Switch
            id="is_active"
            checked={formData.is_active}
            onCheckedChange={(checked) => handleChange("is_active", checked)}
          />
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t border-stone-100">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="border-stone-200 text-stone-600 hover:bg-stone-50"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-teal-500 hover:bg-emerald-400 text-white px-8"
        >
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {item ? "Update Item" : "Add Item"}
        </Button>
      </div>
    </motion.form>
  );
}