import { format } from "date-fns";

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

export default function WeeklyPrintView({ orders, weekStart, weekEnd }) {
  const isWeekView = weekStart.toDateString() !== weekEnd.toDateString();
  
  const weekOrders = orders
    .filter(order => {
      if (!order.pickup_date) return false;
      const pickupDate = new Date(order.pickup_date);
      return pickupDate >= weekStart && pickupDate <= weekEnd;
    })
    .sort((a, b) => new Date(a.pickup_date) - new Date(b.pickup_date));

  return (
    <div className="print-view bg-white p-8">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-view, .print-view * {
            visibility: visible;
          }
          .print-view {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>

      <div className="text-center mb-8 border-b-2 border-stone-300 pb-6">
        <h1 className="text-3xl font-bold text-stone-800">
          {isWeekView ? "Weekly Order Summary" : "Daily Order Summary"}
        </h1>
        <p className="text-stone-600 text-lg mt-2">
          {isWeekView 
            ? `${format(weekStart, "MMMM d")} - ${format(weekEnd, "MMMM d, yyyy")}`
            : format(weekStart, "EEEE, MMMM d, yyyy")
          }
        </p>
        <p className="text-stone-500 mt-1">{weekOrders.length} orders</p>
      </div>

      <div className="space-y-6">
        {weekOrders.map((order) => (
          <div key={order.id} className="border-2 border-stone-300 rounded-lg p-6 break-inside-avoid">
            <div className="flex items-start justify-between mb-4 pb-4 border-b border-stone-200">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{dessertEmojis[order.dessert_type]}</span>
                <div>
                  <h3 className="text-xl font-bold text-stone-800 capitalize">
                    {order.dessert_type}
                    {order.flavor && <span className="text-stone-600 font-normal"> • {order.flavor}</span>}
                  </h3>
                  <p className="text-stone-600">{order.size}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-stone-500">Status</div>
                <div className="font-semibold text-stone-800 capitalize">
                  {order.status?.replace("_", " ")}
                </div>
                {order.priority === "rush" && (
                  <div className="text-rose-600 font-bold text-sm mt-1">⚡ RUSH</div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-4">
              <div>
                <h4 className="font-semibold text-stone-800 mb-2">Customer</h4>
                <div className="space-y-1 text-sm">
                  <p>{order.customer_name}</p>
                  {order.customer_phone && <p>{order.customer_phone}</p>}
                  {order.customer_email && <p>{order.customer_email}</p>}
                </div>
              </div>

              <div className="text-right">
                <h4 className="font-semibold text-stone-800 mb-2">Pickup</h4>
                <p className="text-3xl font-bold text-rose-600 mb-1">
                  {format(new Date(order.pickup_date), "EEE, MMM d, yyyy")}
                </p>
                {order.pickup_time && <p className="text-xl text-stone-700">{order.pickup_time}</p>}
              </div>
            </div>

            {/* Invoice Items */}
            {order.selected_price_items && order.selected_price_items.length > 0 && (
              <div className="mb-4">
                <h4 className="font-semibold text-stone-800 mb-2">Order Items</h4>
                <div className="space-y-2">
                  {order.selected_price_items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start p-2 bg-stone-50 rounded">
                      <div className="flex-1">
                        <p className="font-medium text-stone-800 text-sm">{item.name}</p>
                        {item.description && <p className="text-xs text-stone-600">{item.description}</p>}
                        {item.serves && <p className="text-xs text-stone-500">{item.serves}</p>}
                      </div>
                      <p className="font-semibold text-stone-700 text-sm ml-2">${item.base_price?.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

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

            {order.reference_photos && order.reference_photos.length > 0 && (
              <div className="mb-4">
                <h4 className="font-semibold text-stone-800 mb-2">Reference Photos</h4>
                <div className="grid grid-cols-2 gap-3">
                  {order.reference_photos.map((photo, idx) => (
                    <img
                      key={idx}
                      src={photo}
                      alt={`Reference ${idx + 1}`}
                      className="w-full h-48 object-contain rounded-lg border border-stone-200 bg-stone-50"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-stone-200 pt-4 flex justify-between items-center">
              <div className="text-sm space-y-1">
                <p><span className="font-medium">Total:</span> {order.price ? `$${order.price.toFixed(2)}` : "TBD"}</p>
                <p><span className="font-medium">Deposit:</span> ${(order.deposit_paid || 0).toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-stone-500">Balance Due</p>
                <p className="text-2xl font-bold text-rose-600">
                  ${((order.price || 0) - (order.deposit_paid || 0)).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}