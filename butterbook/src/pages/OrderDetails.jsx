import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, 
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, 
  AlertDialogTitle, AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuTrigger, DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { 
  ArrowLeft, Calendar, Clock, User, Phone, Mail, Pencil, 
  Trash2, ChevronDown, Loader2, DollarSign, Sparkles, FileText, Send, Upload, X, Printer
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import OrderForm from "@/components/orders/OrderForm";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-purple-50 text-purple-700 border-purple-200",
  ready: "bg-emerald-50 text-emerald-700 border-emerald-200",
  delivered: "bg-stone-100 text-stone-600 border-stone-200",
  cancelled: "bg-red-50 text-red-600 border-red-200"
};

const statusLabels = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_progress: "In Progress",
  ready: "Ready for Pickup",
  delivered: "Delivered",
  cancelled: "Cancelled"
};

const sendEmailForStatus = async (order, status) => {
  if (!order.customer_email) {
    throw new Error('No customer email');
  }
  
  const templates = await base44.entities.MessageTemplate.filter({
    trigger_status: status,
    is_enabled: true
  });
  
  if (templates.length === 0) {
    throw new Error('No template found');
  }
  
  const template = templates[0];
  let message = template.message
    .replace(/{{customer_name}}/g, order.customer_name || '')
    .replace(/{{dessert_type}}/g, order.dessert_type || '')
    .replace(/{{pickup_date}}/g, order.pickup_date ? format(new Date(order.pickup_date), "MMMM d, yyyy") : '')
    .replace(/{{pickup_time}}/g, order.pickup_time || '')
    .replace(/{{price}}/g, order.price ? `$${order.price.toFixed(2)}` : '');
  
  await base44.integrations.Core.SendEmail({
    to: order.customer_email,
    subject: template.subject,
    body: message
  });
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

export default function OrderDetails() {
  const [isEditing, setIsEditing] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get("id");

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => base44.entities.Order.filter({ id: orderId }).then(res => res[0]),
    enabled: !!orderId
  });

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Order.update(orderId, data),
    onSuccess: async (updatedOrder, variables) => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setIsEditing(false);
      
      // Send automated email if status changed
      if (variables.status && updatedOrder.customer_email) {
        try {
          const templates = await base44.entities.MessageTemplate.filter({
            trigger_status: variables.status,
            is_enabled: true
          });
          
          if (templates.length > 0) {
            const template = templates[0];
            let message = template.message
              .replace(/{{customer_name}}/g, updatedOrder.customer_name || '')
              .replace(/{{dessert_type}}/g, updatedOrder.dessert_type || '')
              .replace(/{{pickup_date}}/g, updatedOrder.pickup_date ? format(new Date(updatedOrder.pickup_date), "MMMM d, yyyy") : '')
              .replace(/{{pickup_time}}/g, updatedOrder.pickup_time || '')
              .replace(/{{price}}/g, updatedOrder.price ? `$${updatedOrder.price.toFixed(2)}` : '');
            
            await base44.integrations.Core.SendEmail({
              to: updatedOrder.customer_email,
              subject: template.subject,
              body: message
            });
          }
        } catch (error) {
          console.error('Failed to send automated email:', error);
        }
      }
    }
  });

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.Order.delete(orderId),
    onSuccess: () => {
      navigate(createPageUrl("Dashboard"));
    }
  });

  const handleStatusChange = (newStatus) => {
    updateMutation.mutate({ status: newStatus });
  };

  const handleSendEmail = async () => {
    setSendingEmail(true);
    try {
      await sendEmailForStatus(order, order.status);
      alert('Email sent successfully!');
    } catch (error) {
      alert(error.message || 'Failed to send email');
    } finally {
      setSendingEmail(false);
    }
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
      
      const updatedPhotos = [...(order.reference_photos || []), ...newPhotoUrls];
      await updateMutation.mutateAsync({ reference_photos: updatedPhotos });
    } catch (error) {
      console.error("Upload failed:", error);
      alert('Failed to upload photos');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = async (indexToRemove) => {
    const updatedPhotos = order.reference_photos.filter((_, index) => index !== indexToRemove);
    await updateMutation.mutateAsync({ reference_photos: updatedPhotos });
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-50 via-rose-50/30 to-amber-50/20 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-rose-400" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-50 via-rose-50/30 to-amber-50/20 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-xl font-semibold text-stone-700">Order not found</h2>
          <Button
            onClick={() => navigate(createPageUrl("Dashboard"))}
            className="mt-4 bg-teal-500 hover:bg-emerald-400"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-50 via-rose-50/30 to-amber-50/20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Button
              variant="ghost"
              onClick={() => setIsEditing(false)}
              className="mb-4 text-stone-600 hover:text-stone-800 hover:bg-stone-100"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Cancel Edit
            </Button>
            <h1 className="text-3xl font-bold text-stone-800">
              Edit Order ✏️
            </h1>
          </motion.div>

          <OrderForm
            order={order}
            onSubmit={(data) => updateMutation.mutate(data)}
            onCancel={() => setIsEditing(false)}
            isLoading={updateMutation.isPending}
          />
        </div>
      </div>
    );
  }

  const balanceDue = (order.price || 0) - (order.deposit_paid || 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-rose-50/30 to-amber-50/20">
      <style>
        {`
          @media print {
            @page {
              size: letter;
              margin: 0.5in;
            }
            body * { visibility: hidden; }
            .print-content, .print-content * { visibility: visible; }
            .print-content { 
              position: absolute; 
              left: 0; 
              top: 0; 
              width: 100%; 
              padding: 20px !important;
              background: white !important;
            }
            .print\\:hidden { display: none !important; }
            .print-2-col { 
              display: grid !important;
              grid-template-columns: 1fr 1fr !important;
              gap: 16px !important;
            }
            .print-full-width {
              grid-column: 1 / -1 !important;
            }
            .print-section {
              break-inside: avoid !important;
              page-break-inside: avoid !important;
              padding: 12px !important;
              font-size: 0.9rem !important;
            }
            .print-section h3 {
              font-size: 1rem !important;
              margin-bottom: 8px !important;
            }
            .print-section h1 {
              font-size: 1.5rem !important;
              margin-bottom: 8px !important;
            }
            .print-photos {
              display: grid !important;
              grid-template-columns: repeat(2, 1fr) !important;
              gap: 8px !important;
            }
            .print-content img {
              height: 200px !important;
              object-fit: contain !important;
              background: #f5f5f5 !important;
            }
          }
        `}
      </style>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print-content">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate(createPageUrl("Dashboard"))}
              className="mb-4 text-stone-600 hover:text-stone-800 hover:bg-stone-100 print:hidden"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Orders
            </Button>
            <div className="flex items-center gap-3">
              <span className="text-4xl">{dessertEmojis[order.dessert_type]}</span>
              <div>
                <h1 className="text-2xl font-bold text-stone-800 capitalize">
                  {order.dessert_type}
                  {order.flavor && <span className="text-stone-500 font-normal"> • {order.flavor}</span>}
                </h1>
                <p className="text-stone-500">{order.size}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handlePrint}
              className="border-stone-200 hover:bg-stone-50 print:hidden"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsEditing(true)}
              className="border-stone-200 hover:bg-stone-50 print:hidden"
            >
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 print:hidden">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this order?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. The order will be permanently removed.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteMutation.mutate()}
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
        </motion.div>

        {/* Client & Pickup Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 mb-6 print-full-width print-section"
        >
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-stone-500 uppercase mb-3">Customer</h3>
              <p className="text-lg font-bold text-stone-800 mb-2">{order.customer_name}</p>
              {order.customer_phone && (
                <p className="text-stone-600">{order.customer_phone}</p>
              )}
              {order.customer_email && (
                <p className="text-stone-600">{order.customer_email}</p>
              )}
            </div>
            <div className="text-left md:text-right">
              <h3 className="text-sm font-semibold text-stone-500 uppercase mb-3">Pickup</h3>
              <p className="text-3xl font-bold text-rose-600 mb-1">
                {order.pickup_date 
                  ? format(new Date(order.pickup_date), "EEE, MMM d, yyyy")
                  : "No date set"
                }
              </p>
              {order.pickup_time && (
                <p className="text-xl text-stone-700">{order.pickup_time}</p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Detailed Invoice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 mb-6 print-full-width print-section"
        >
          <h3 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-rose-500" />
            Invoice
          </h3>
          
          {order.selected_price_items && order.selected_price_items.length > 0 ? (
            <div className="space-y-3">
              {/* Line Items */}
              <div className="space-y-2">
                {order.selected_price_items.map((item, index) => (
                  <div key={index} className="flex justify-between items-start py-2 border-b border-stone-100">
                    <div className="flex-1">
                      <p className="font-medium text-stone-800">{item.name}</p>
                      {item.description && <p className="text-xs text-stone-600 mt-1">{item.description}</p>}
                      {item.serves && <p className="text-xs text-stone-500 mt-1">{item.serves}</p>}
                    </div>
                    <p className="font-semibold text-stone-700 ml-4">${item.base_price?.toFixed(2)}</p>
                  </div>
                ))}
              </div>
              
              {/* Subtotal & Total */}
              <div className="pt-3 space-y-2">
                <div className="flex justify-between items-center text-stone-600">
                  <span>Subtotal</span>
                  <span className="font-semibold">${(order.price || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t-2 border-stone-300">
                  <span className="text-lg font-semibold text-stone-800">Total</span>
                  <span className="text-xl font-bold text-stone-800">${(order.price || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-stone-600">
                  <span>Deposit Paid</span>
                  <span className="text-emerald-600 font-semibold">-${(order.deposit_paid || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t-2 border-stone-300">
                  <span className="text-lg font-semibold text-stone-800">Balance Due</span>
                  <span className={`text-2xl font-bold ${balanceDue > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                    ${balanceDue.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-stone-500 text-sm">No items added yet</p>
          )}
        </motion.div>

        {/* Status & Payment */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 print-2-col">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 print-section"
          >
            <h3 className="text-lg font-semibold text-stone-800 mb-4">Status</h3>
            <div className="flex flex-wrap items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    className={`${statusStyles[order.status]} border font-medium`}
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : null}
                    {statusLabels[order.status]}
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <DropdownMenuItem
                      key={value}
                      onClick={() => handleStatusChange(value)}
                      className={order.status === value ? "bg-stone-100" : ""}
                    >
                      {label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSendEmail}
                disabled={sendingEmail || !order.customer_email}
                className="border-stone-200 hover:bg-stone-50 h-9 w-9 p-0"
                title={!order.customer_email ? "No email address" : "Send status email"}
              >
                {sendingEmail ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
              {order.priority === "rush" && (
                <div className="flex items-center gap-1 text-rose-500 font-medium text-sm">
                  <Sparkles className="w-4 h-4" />
                  Rush Order
                </div>
              )}
            </div>
          </motion.div>

          {/* Payment Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 print-section"
          >
            <h3 className="text-lg font-semibold text-stone-800 mb-4">Payment</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-stone-600">Total Price</span>
                <span className="text-lg font-semibold text-stone-800">
                  {order.price ? `$${order.price.toFixed(2)}` : "TBD"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone-600">Deposit Paid</span>
                <span className="text-stone-700">
                  ${(order.deposit_paid || 0).toFixed(2)}
                </span>
              </div>
              <div className="border-t border-stone-100 pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-stone-800 font-medium">Balance Due</span>
                  <span className={`text-lg font-bold ${balanceDue > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                    ${balanceDue.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Order Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white rounded-2xl border-2 border-stone-300 p-6 shadow-sm mb-6 print-full-width print-section"
        >
          {/* Invoice - Selected Items */}
            {order.selected_price_items && order.selected_price_items.length > 0 && (
              <div className="mb-4">
                <h4 className="font-semibold text-stone-800 mb-3">Order Items</h4>
                <div className="space-y-2">
                  {order.selected_price_items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
                      <div>
                        <p className="font-medium text-stone-800">{item.name}</p>
                        {item.serves && <p className="text-xs text-stone-500">{item.serves}</p>}
                      </div>
                      <p className="font-semibold text-stone-700">${item.base_price?.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          {/* Order Details */}
            {(order.occasion || order.decoration_details || order.special_requests) && (
              <div className="mb-4 p-3 bg-stone-50 rounded-lg">
                {order.occasion && (
                  <div className="mb-2">
                    <p className="text-xs text-stone-500 font-semibold uppercase mb-1">Occasion</p>
                    <p className="text-sm text-stone-700">{order.occasion}</p>
                  </div>
                )}
                {order.decoration_details && (
                  <div className="mb-2">
                    <p className="text-xs text-stone-500 font-semibold uppercase mb-1">Decoration</p>
                    <p className="text-sm text-stone-700">{order.decoration_details}</p>
                  </div>
                )}
                {order.special_requests && (
                  <div>
                    <p className="text-xs text-stone-500 font-semibold uppercase mb-1">Special Requests</p>
                    <p className="text-sm text-stone-700">{order.special_requests}</p>
                  </div>
                )}
              </div>
            )}

          {/* Reference Photos */}
          {order.reference_photos && order.reference_photos.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-stone-800">Reference Photos</h4>
                <label className="cursor-pointer print:hidden">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-rose-200 text-rose-600 hover:bg-rose-50"
                    disabled={uploading}
                    asChild
                  >
                    <span>
                      {uploading ? (
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3 mr-1" />
                      )}
                      {uploading ? 'Uploading...' : 'Add'}
                    </span>
                  </Button>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {order.reference_photos.map((photoUrl, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={photoUrl}
                      alt={`Reference ${index + 1}`}
                      className="w-full h-64 object-contain rounded-lg border border-stone-200 bg-stone-50"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity print:hidden"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payment Info */}
          <div className="border-t border-stone-200 pt-4 flex justify-between items-center">
            <div className="text-sm space-y-1">
              <p><span className="font-medium">Total:</span> {order.price ? `$${order.price.toFixed(2)}` : "TBD"}</p>
              <p><span className="font-medium">Deposit:</span> ${(order.deposit_paid || 0).toFixed(2)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-stone-500">Balance Due</p>
              <p className={`text-2xl font-bold ${balanceDue > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                ${balanceDue.toFixed(2)}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}