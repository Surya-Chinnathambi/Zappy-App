import { useEffect, useState } from "react";
import { Users, Package, ShoppingBag, TrendingUp, Clock } from "lucide-react";
import { api, Stats } from "@/lib/api";
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.stats()
      .then(setStats)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return <div className="text-destructive bg-destructive/10 rounded-lg p-4">{error}</div>;
  }

  const statCards = [
    { label: "Total Users", value: stats?.users ?? 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Total Orders", value: stats?.orders ?? 0, icon: ShoppingBag, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Active Products", value: stats?.products ?? 0, icon: Package, color: "text-orange-600", bg: "bg-orange-50" },
    { label: "Revenue", value: formatCurrency(stats?.revenue ?? 0), icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Welcome back! Here's what's happening.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-card border rounded-xl p-4">
            <div className="flex items-start justify-between mb-3">
              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", card.bg)}>
                <card.icon size={20} className={card.color} />
              </div>
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-sm text-muted-foreground mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border rounded-xl">
        <div className="flex items-center gap-2 px-4 py-3 border-b">
          <Clock size={16} className="text-muted-foreground" />
          <h2 className="font-semibold">Recent Orders</h2>
        </div>
        {!stats?.recentOrders?.length ? (
          <div className="p-8 text-center text-muted-foreground text-sm">No orders yet</div>
        ) : (
          <div className="divide-y">
            {stats.recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium">#{String(order.id).padStart(5, "0")}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.userName ?? "Guest"} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn("text-xs font-medium px-2 py-1 rounded-full", ORDER_STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700")}>
                    {ORDER_STATUS_LABELS[order.status] ?? order.status}
                  </span>
                  <span className="text-sm font-semibold">{formatCurrency(order.total)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
