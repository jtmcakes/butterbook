import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2, Upload, X, Check, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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



const timeSlots = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"
];

const occasions = [
  "Birthday",
  "Wedding",
  "Anniversary",
  "Baby Shower",
  "Bridal Shower",
  "Graduation",
  "Retirement",
  "Holiday",
  "Corporate Event",
  "Other"
];

export default function OrderForm({ order, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    dessert_type: "cake",
    flavor: "",
    size: "",
    occasion: "",
    decoration_details: "",
    special_requests: "",
    reference_photos: [],
    pickup_date: "",
    pickup_time: "",
    price: "",
    deposit_paid: "",
    status: "pending",
    priority: "normal"
  });
  const [selectedPriceItems, setSelectedPriceItems] = useState([]);
  const [expandedCategories, setExpandedCategories] = useState([]);
  const [uploading, setUploading] = useState(false);

  const { data: priceItems = [] } = useQuery({
    queryKey: ["priceItems"],
    queryFn: () => base44.entities.PriceItem.filter({ is_active: true })
  });

  const { data: flavors = [] } = useQuery({
    queryKey: ["flavors"],
    queryFn: () => base44.entities.Flavor.filter({ is_active: true })
  });

  useEffect(() => {
    if (order) {
      setFormData({
        ...order,
        price: order.price || "",
        deposit_paid: order.deposit_paid || ""
      });
      setSelectedPriceItems(order.selected_price_items || []);
    }
  }, [order]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map(file => 
        base44.integrations.Core.UploadFile({ file })
      );
      const results = await Promise.all(uploadPromises);
      const newPhotoUrls = results.map(result => result.file_url);
      
      setFormData(prev => ({
        ...prev,
        reference_photos: [...(prev.reference_photos || []), ...newPhotoUrls]
      }));
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      reference_photos: prev.reference_photos.filter((_, index) => index !== indexToRemove)
    }));
  };

  const togglePriceItem = (item) => {
    setSelectedPriceItems(prev => {
      const isSelected = prev.some(i => i.id === item.id);
      const newSelection = isSelected 
        ? prev.filter(i => i.id !== item.id)
        : [...prev, item];
      
      // Calculate total price
      const totalPrice = newSelection.reduce((sum, item) => sum + (item.base_price || 0), 0);
      
      // Update form data
      setFormData(current => ({
        ...current,
        price: totalPrice
      }));
      
      return newSelection;
    });
  };

  const toggleCategory = (category) => {
    setExpandedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  // Group items by category and get dessert type labels
  const getCategoryLabel = (category) => {
    const dessertType = dessertTypes.find(t => t.value === category);
    return dessertType ? dessertType.label : category;
  };

  const itemsByCategory = priceItems.reduce((acc, item) => {
    const category = item.category || item.dessert_type || "Uncategorized";
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {});

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedPriceItems.length === 0) {
      alert("Please select at least one item from the price list");
      return;
    }
    const submitData = {
      ...formData,
      selected_price_items: selectedPriceItems,
      price: formData.price ? parseFloat(formData.price) : null,
      deposit_paid: formData.deposit_paid ? parseFloat(formData.deposit_paid) : null
    };
    onSubmit(submitData);
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-8"
    >
      {/* Customer Information */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100">
        <h3 className="text-lg font-semibold text-stone-800 mb-4">Customer Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="customer_name">Name *</Label>
            <Input
              id="customer_name"
              value={formData.customer_name}
              onChange={(e) => handleChange("customer_name", e.target.value)}
              placeholder="Customer name"
              required
              className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer_phone">Phone</Label>
            <Input
              id="customer_phone"
              value={formData.customer_phone}
              onChange={(e) => handleChange("customer_phone", e.target.value)}
              placeholder="(555) 123-4567"
              className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="customer_email">Email</Label>
            <Input
              id="customer_email"
              type="email"
              value={formData.customer_email}
              onChange={(e) => handleChange("customer_email", e.target.value)}
              placeholder="customer@email.com"
              className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
            />
          </div>
        </div>
      </div>

      {/* Order Details */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100">
        <h3 className="text-lg font-semibold text-stone-800 mb-4">Order Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 md:col-span-2">
            <Label>Select Items from Price List *</Label>
            <div className="space-y-2">
              {Object.keys(itemsByCategory).map(category => {
                const isExpanded = expandedCategories.includes(category);
                const categoryItems = itemsByCategory[category];
                const selectedInCategory = categoryItems.filter(item => 
                  selectedPriceItems.some(i => i.id === item.id)
                ).length;
                
                return (
                  <div key={category} className="border border-stone-200 rounded-lg bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleCategory(category)}
                      className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <ChevronDown 
                          className={`w-5 h-5 text-stone-400 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`} 
                        />
                        <span className="font-semibold text-stone-800">{getCategoryLabel(category)}</span>
                        {selectedInCategory > 0 && (
                          <span className="text-sm text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full">
                            {selectedInCategory} selected
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-stone-500">{categoryItems.length} items</span>
                    </button>
                    
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 pt-0 bg-stone-50">
                            {categoryItems.map(item => {
                              const isSelected = selectedPriceItems.some(i => i.id === item.id);
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => togglePriceItem(item)}
                                  className={`flex items-start gap-3 p-3 rounded-lg border-2 transition-all text-left ${
                                    isSelected 
                                      ? 'border-teal-500 bg-teal-50' 
                                      : 'border-stone-200 bg-white hover:border-stone-300'
                                  }`}
                                >
                                  <div className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center mt-0.5 ${
                                    isSelected ? 'bg-teal-500 border-teal-500' : 'border-stone-300'
                                  }`}>
                                    {isSelected && <Check className="w-3 h-3 text-white" />}
                                  </div>
                                  <div className="flex-1">
                                    <div className="font-medium text-stone-800">{item.name}</div>
                                    <div className="text-sm text-stone-500">{item.serves}</div>
                                    <div className="text-sm font-semibold text-teal-600 mt-1">
                                      ${item.base_price?.toFixed(2)}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
            {selectedPriceItems.length > 0 && (
              <div className="text-sm text-stone-600 mt-2">
                Selected: {selectedPriceItems.map(i => i.name).join(", ")}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label>Flavor / Variety</Label>
            <Select value={formData.flavor} onValueChange={(v) => handleChange("flavor", v)}>
              <SelectTrigger className="border-stone-200">
                <SelectValue placeholder="Select flavor..." />
              </SelectTrigger>
              <SelectContent>
                {flavors.map(flavor => (
                  <SelectItem key={flavor.id} value={flavor.name}>
                    {flavor.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="size">Size / Quantity</Label>
            <Input
              id="size"
              value={formData.size}
              onChange={(e) => handleChange("size", e.target.value)}
              placeholder="e.g., 8-inch, 2 dozen"
              className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
            />
          </div>
          <div className="space-y-2">
            <Label>Occasion</Label>
            <Select value={formData.occasion} onValueChange={(v) => handleChange("occasion", v)}>
              <SelectTrigger className="border-stone-200">
                <SelectValue placeholder="Select occasion..." />
              </SelectTrigger>
              <SelectContent>
                {occasions.map(occasion => (
                  <SelectItem key={occasion} value={occasion}>
                    {occasion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Priority</Label>
            <Select value={formData.priority} onValueChange={(v) => handleChange("priority", v)}>
              <SelectTrigger className="border-stone-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="rush">🔥 Rush Order</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="decoration_details">Decoration Details</Label>
            <Textarea
              id="decoration_details"
              value={formData.decoration_details}
              onChange={(e) => handleChange("decoration_details", e.target.value)}
              placeholder="Describe the decoration, theme, colors, inscription..."
              rows={3}
              className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="special_requests">Special Requests / Dietary Notes</Label>
            <Textarea
              id="special_requests"
              value={formData.special_requests}
              onChange={(e) => handleChange("special_requests", e.target.value)}
              placeholder="Allergies, dietary restrictions, special requests..."
              rows={2}
              className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
            />
          </div>
          
          {/* Reference Photos */}
          <div className="space-y-2 md:col-span-2">
            <Label>Reference Photos</Label>
            <div className="space-y-3">
              {formData.reference_photos && formData.reference_photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {formData.reference_photos.map((photoUrl, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={photoUrl}
                        alt={`Reference ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg border border-stone-200"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-stone-300 rounded-lg hover:border-rose-300 hover:bg-rose-50 transition-colors cursor-pointer">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
                {uploading ? (
                  <>
                    <Loader2 className="w-5 h-5 text-rose-500 animate-spin" />
                    <span className="text-sm text-stone-600">Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-stone-400" />
                    <span className="text-sm text-stone-600">Upload reference photos</span>
                  </>
                )}
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Pickup & Payment */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100">
        <h3 className="text-lg font-semibold text-stone-800 mb-4">Pickup & Payment</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Pickup Date *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left font-normal border-stone-200">
                  <CalendarIcon className="mr-2 h-4 w-4 text-stone-400" />
                  {formData.pickup_date ? format(new Date(formData.pickup_date), "PPP") : "Select date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={formData.pickup_date ? new Date(formData.pickup_date) : undefined}
                  onSelect={(date) => handleChange("pickup_date", date ? format(date, "yyyy-MM-dd") : "")}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <Label>Pickup Time</Label>
            <Select value={formData.pickup_time} onValueChange={(v) => handleChange("pickup_time", v)}>
              <SelectTrigger className="border-stone-200">
                <SelectValue placeholder="Select time" />
              </SelectTrigger>
              <SelectContent>
                {timeSlots.map(time => (
                  <SelectItem key={time} value={time}>{time}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Total Price ($)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={(e) => handleChange("price", e.target.value)}
              placeholder="0.00"
              className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deposit_paid">Deposit Paid ($)</Label>
            <Input
              id="deposit_paid"
              type="number"
              step="0.01"
              min="0"
              value={formData.deposit_paid}
              onChange={(e) => handleChange("deposit_paid", e.target.value)}
              placeholder="0.00"
              className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
            />
          </div>
          {order && (
            <div className="space-y-2">
              <Label>Order Status</Label>
              <Select value={formData.status} onValueChange={(v) => handleChange("status", v)}>
                <SelectTrigger className="border-stone-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="ready">Ready</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-end">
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
          {order ? "Update Order" : "Create Order"}
        </Button>
      </div>
    </motion.form>
  );
}