import { useEffect, useState } from "react";
import { Search, ChevronDown, Package, Truck, CheckCircle2, AlertCircle, Clock, Filter } from "lucide-react";
import { api, AdminOrder } from "@/lib/api";
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS, cn } from "@/lib/utils";

const STATUS_OPTIONS = ["all", "processing", "confirmed", "out_for_delivery", "delivered", "cancelled"];

const STATUS_ICONS: Record<string, any> = {
  processing: Clock,
  confirmed: CheckCircle2,
  out_for_delivery: Truck,
  delivered: Package,
  cancelled: AlertCircle,
};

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

  const statusCounts = STATUS_OPTIONS.slice(1).reduce((acc, s) => {
    acc[s] = orders.filter((o) => o.status === s).length;
    return acc;
  }, {} as Record<string, number>);

  if (loading) return (
    <div className="space-y-4">
      <div className="h-8 w-40 bg-muted rounded animate-pulse" />
      <div className="grid grid-cols-5 gap-3">
        {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground text-sm mt-0.5">{orders.length} total orders</p>
      </div>

      {/* Status summary pills */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {[{ label: "All", key: "all", count: orders.length }, ...STATUS_OPTIONS.slice(1).map((s) => ({ label: ORDER_STATUS_LABELS[s], key: s, count: statusCounts[s] ?? 0 }))].map((s) => (
          <button
            key={s.key}
            onClick={() => setStatusFilter(s.key)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl border p-2.5 text-center transition-all",
              statusFilter === s.key
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-card hover:bg-muted/60 border-border text-muted-foreground"
            )}
          >
            <span className={cn("text-xl font-bold", statusFilter === s.key ? "text-white" : "text-foreground")}>{s.count}</span>
            <span className="text-xs font-medium leading-tight">{s.label}</span>
          </button>
        ))}
      </div>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer name or phone…"
            className="w-full border rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 rounded-xl">
          <Filter size={14} />
          <span>{filtered.length} shown</span>
        </div>
      </div>

      {/* Orders list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="bg-card border rounded-2xl p-12 text-center text-muted-foreground">
            <Package size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No orders found</p>
            <p className="text-sm mt-1">Try adjusting your search or filter</p>
          </div>
        )}
        {filtered.map((order) => {
          const StatusIcon = STATUS_ICONS[order.status] ?? Clock;
          const isExpanded = expandedId === order.id;
          return (
            <div key={order.id} className="bg-card border rounded-2xl overflow-hidden hover:shadow-sm transition-shadow">
              <div
                className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-muted/20 transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : order.id)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-primary font-bold text-xs">#{String(order.id).slice(-3)}</span>
                  </div>
                  <div>
                    <p className="font-bold text-sm">Order #{String(order.id).padStart(5, "0")}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      <span className="font-medium text-foreground/80">{order.userName ?? "Guest"}</span>
                      {order.userPhone ? ` · ${order.userPhone}` : ""}
                      {" · "}{formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn("hidden sm:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-full", ORDER_STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700")}>
                    <StatusIcon size={12} />
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                  <span className="font-bold text-sm">{formatCurrency(order.total)}</span>
                  <ChevronDown
                    size={16}
                    className={cn("text-muted-foreground transition-transform duration-200", isExpanded ? "rotate-180" : "")}
                  />
                </div>
              </div>

              {isExpanded && (
                <div className="border-t px-5 py-4 space-y-4 bg-muted/20">
                  {/* Items */}
                  <div>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Order Items</p>
                    <div className="bg-card rounded-xl border divide-y overflow-hidden">
                      {(order.items as any[]).map((item: any, i: number) => (
                        <div key={i} className="flex items-center justify-between px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs">
                              {item.quantity}
                            </div>
                            <span className="text-sm font-medium">{item.name}</span>
                            <span className="text-xs text-muted-foreground">({item.unit})</span>
                          </div>
                          <span className="font-semibold text-sm">{formatCurrency(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bill summary */}
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: "Subtotal", value: formatCurrency(order.subtotal) },
                      { label: "Delivery Fee", value: formatCurrency(order.deliveryFee) },
                      { label: "Total", value: formatCurrency(order.total), highlight: true },
                    ].map((b) => (
                      <div key={b.label} className={cn("rounded-xl p-3 text-center border", b.highlight ? "bg-primary/5 border-primary/20" : "bg-card")}>
                        <p className="text-xs text-muted-foreground mb-1">{b.label}</p>
                        <p className={cn("font-bold text-base", b.highlight ? "text-primary" : "")}>{b.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Address */}
                  <div className="bg-card rounded-xl border p-4">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Delivery Address</p>
                    <p className="text-sm">{order.address}</p>
                  </div>

                  {/* Update status */}
                  <div>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Update Order Status</p>
                    <div className="flex flex-wrap gap-2">
                      {["processing", "confirmed", "out_for_delivery", "delivered", "cancelled"].map((s) => {
                        const SIcon = STATUS_ICONS[s] ?? Clock;
                        return (
                          <button
                            key={s}
                            disabled={order.status === s || updatingId === order.id}
                            onClick={() => handleStatusChange(order.id, s)}
                            className={cn(
                              "flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl font-semibold transition-all border",
                              order.status === s
                                ? cn("border-2", ORDER_STATUS_COLORS[s], "border-current opacity-100 shadow-sm")
                                : "hover:bg-muted border-border text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <SIcon size={12} />
                            {ORDER_STATUS_LABELS[s]}
                            {order.status === s && <CheckCircle2 size={11} className="ml-0.5" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
