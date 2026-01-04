import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2, Info } from "lucide-react";
import { motion } from "framer-motion";

const statusOptions = [
  { value: "confirmed", label: "Order Confirmed" },
  { value: "in_progress", label: "Order In Progress" },
  { value: "ready", label: "Ready for Pickup" },
  { value: "delivered", label: "Order Delivered" }
];

export default function MessageTemplateForm({ template, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    trigger_status: "confirmed",
    subject: "",
    message: "",
    is_enabled: true
  });

  useEffect(() => {
    if (template) {
      setFormData(template);
    }
  }, [template]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 space-y-6"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Trigger Status *</Label>
          <Select value={formData.trigger_status} onValueChange={(v) => handleChange("trigger_status", v)}>
            <SelectTrigger className="border-stone-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-stone-500">
            This message will be sent when an order status changes to this status
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="subject">Email Subject *</Label>
          <Input
            id="subject"
            value={formData.subject}
            onChange={(e) => handleChange("subject", e.target.value)}
            placeholder="e.g., Your order is confirmed!"
            required
            className="border-stone-200 focus:border-rose-300 focus:ring-rose-200"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">Message *</Label>
          <Textarea
            id="message"
            value={formData.message}
            onChange={(e) => handleChange("message", e.target.value)}
            placeholder="Write your message here..."
            rows={8}
            required
            className="border-stone-200 focus:border-rose-300 focus:ring-rose-200 font-mono text-sm"
          />
          <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
            <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-blue-800">
              <p className="font-medium mb-1">Available placeholders:</p>
              <p className="text-blue-700">
                {"{{customer_name}}, {{dessert_type}}, {{flavor}}, {{pickup_date}}, {{pickup_time}}, {{price}}"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-stone-50 rounded-lg">
          <Label htmlFor="is_enabled" className="cursor-pointer">Enable automated sending</Label>
          <Switch
            id="is_enabled"
            checked={formData.is_enabled}
            onCheckedChange={(checked) => handleChange("is_enabled", checked)}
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
          {template ? "Update Template" : "Create Template"}
        </Button>
      </div>
    </motion.form>
  );
}