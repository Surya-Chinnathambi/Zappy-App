import { useEffect, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { api, AdminOrder } from "@/lib/api";
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS, cn } from "@/lib/utils";

const STATUS_OPTIONS = ["all", "processing", "confirmed", "out_for_delivery", "delivered", "cancelled"];

export function Orders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    api.getOrders()
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const updated = await api.updateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: updated.status } : o)));
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch = !q || String(o.id).includes(q) || (o.userName ?? "").toLowerCase().includes(q) || (o.userPhone ?? "").includes(q);
    return matchStatus && matchSearch;
  });

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Orders</h1>
        <p className="text-muted-foreground text-sm mt-0.5">{orders.length} total orders</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer..."
            className="w-full border rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s === "all" ? "All Statuses" : ORDER_STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="bg-card border rounded-xl p-8 text-center text-muted-foreground">No orders found</div>
        )}
        {filtered.map((order) => (
          <div key={order.id} className="bg-card border rounded-xl overflow-hidden">
            <div
              className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
            >
              <div className="flex items-center gap-3">
                <div>
                  <p className="font-semibold text-sm">#{String(order.id).padStart(5, "0")}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.userName ?? "Guest"} · {order.userPhone ?? ""} · {formatDate(order.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn("text-xs font-medium px-2 py-1 rounded-full", ORDER_STATUS_COLORS[order.status] ?? "bg-gray-100")}>
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
                <span className="font-semibold text-sm">{formatCurrency(order.total)}</span>
                <ChevronDown
                  size={16}
                  className={cn("text-muted-foreground transition-transform", expandedId === order.id ? "rotate-180" : "")}
                />
              </div>
            </div>

            {expandedId === order.id && (
              <div className="border-t px-4 py-3 space-y-3">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Items</p>
                  <div className="space-y-1">
                    {(order.items as any[]).map((item: any, i: number) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span>{item.quantity}x {item.name} <span className="text-muted-foreground">({item.unit})</span></span>
                        <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 py-2 border-t text-sm">
                  <div><p className="text-xs text-muted-foreground">Subtotal</p><p className="font-medium">{formatCurrency(order.subtotal)}</p></div>
                  <div><p className="text-xs text-muted-foreground">Delivery</p><p className="font-medium">{formatCurrency(order.deliveryFee)}</p></div>
                  <div><p className="text-xs text-muted-foreground">Total</p><p className="font-semibold text-primary">{formatCurrency(order.total)}</p></div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Delivery Address</p>
                  <p className="text-sm">{order.address}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Update Status</p>
                  <div className="flex flex-wrap gap-2">
                    {["processing", "confirmed", "out_for_delivery", "delivered", "cancelled"].map((s) => (
                      <button
                        key={s}
                        disabled={order.status === s || updatingId === order.id}
                        onClick={() => handleStatusChange(order.id, s)}
                        className={cn(
                          "text-xs px-3 py-1.5 rounded-lg font-medium transition-colors border",
                          order.status === s
                            ? "bg-primary text-primary-foreground border-primary"
                            : "hover:bg-muted border-border text-muted-foreground"
                        )}
                      >
                        {ORDER_STATUS_LABELS[s]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
