import { useEffect, useState } from "react";
import { Users, Package, ShoppingBag, TrendingUp, Clock, ArrowUpRight, Zap, CheckCircle2, AlertCircle, Truck } from "lucide-react";
import { api, Stats } from "@/lib/api";
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "@/lib/utils";
import { cn } from "@/lib/utils";

const STATUS_ICON: Record<string, any> = {
  processing: AlertCircle,
  confirmed: CheckCircle2,
  out_for_delivery: Truck,
  delivered: CheckCircle2,
  cancelled: AlertCircle,
};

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
      <div className="space-y-6">
        <div>
          <div className="h-7 w-40 bg-muted rounded animate-pulse mb-2" />
          <div className="h-4 w-60 bg-muted rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-card border rounded-2xl p-5 h-28 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-4">
        <AlertCircle size={18} />
        {error}
      </div>
    );
  }

  const revenue = Number(stats?.revenue ?? 0);
  const orders = stats?.orders ?? 0;
  const avgOrder = orders > 0 ? Math.round(revenue / orders) : 0;

  const statCards = [
    {
      label: "Total Revenue",
      value: formatCurrency(stats?.revenue ?? 0),
      sub: `Avg ${formatCurrency(String(avgOrder))} / order`,
      icon: TrendingUp,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      trend: "+12%",
      trendUp: true,
    },
    {
      label: "Total Orders",
      value: stats?.orders ?? 0,
      sub: "All time",
      icon: ShoppingBag,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-600",
      trend: "+8%",
      trendUp: true,
    },
    {
      label: "Active Products",
      value: stats?.products ?? 0,
      sub: "In catalogue",
      icon: Package,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
      trend: null,
      trendUp: true,
    },
    {
      label: "Total Users",
      value: stats?.users ?? 0,
      sub: "Registered customers",
      icon: Users,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      trend: "+24%",
      trendUp: true,
    },
  ];

  const statusCounts: Record<string, number> = {};
  (stats?.recentOrders ?? []).forEach((o) => {
    statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;
  });

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Welcome back! Here's your store overview.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 rounded-xl px-4 py-2.5 text-sm font-semibold">
          <Zap size={15} />
          Zappy Commerce
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-card border rounded-2xl p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", card.iconBg)}>
                <card.icon size={20} className={card.iconColor} />
              </div>
              {card.trend && (
                <span className={cn(
                  "flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full",
                  card.trendUp ? "text-emerald-700 bg-emerald-50" : "text-red-700 bg-red-50"
                )}>
                  <ArrowUpRight size={11} />
                  {card.trend}
                </span>
              )}
            </div>
            <p className="text-2xl font-bold tracking-tight">{card.value}</p>
            <p className="text-sm font-medium text-foreground mt-0.5">{card.label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Order status summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {["processing", "confirmed", "out_for_delivery", "delivered", "cancelled"].map((s) => {
          const Icon = STATUS_ICON[s] ?? Clock;
          const cnt = (stats?.recentOrders ?? []).filter((o) => o.status === s).length;
          return (
            <div key={s} className={cn("rounded-xl border p-3 flex items-center gap-3", ORDER_STATUS_COLORS[s] ? "" : "bg-card")}>
              <span className={cn("text-xs font-medium px-2 py-1 rounded-full w-full text-center", ORDER_STATUS_COLORS[s])}>
                {ORDER_STATUS_LABELS[s]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent orders */}
        <div className="lg:col-span-2 bg-card border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-muted-foreground" />
              <h2 className="font-semibold">Recent Orders</h2>
            </div>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
              {stats?.recentOrders?.length ?? 0} orders
            </span>
          </div>

          {!stats?.recentOrders?.length ? (
            <div className="py-12 text-center text-muted-foreground text-sm">
              <ShoppingBag size={36} className="mx-auto mb-3 opacity-30" />
              No orders yet
            </div>
          ) : (
            <div className="divide-y">
              {stats.recentOrders.map((order) => {
                const Icon = STATUS_ICON[order.status] ?? Clock;
                return (
                  <div key={order.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        #{String(order.id).slice(-2)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">#{String(order.id).padStart(5, "0")}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.userName ?? "Guest"} · {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", ORDER_STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700")}>
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </span>
                      <span className="text-sm font-bold">{formatCurrency(order.total)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick actions panel */}
        <div className="space-y-4">
          <div className="bg-card border rounded-2xl p-5">
            <h3 className="font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: "Add Product", href: "/products", icon: Package, color: "text-orange-600 bg-orange-50" },
                { label: "View Orders", href: "/orders", icon: ShoppingBag, color: "text-violet-600 bg-violet-50" },
                { label: "Add Category", href: "/categories", icon: Package, color: "text-blue-600 bg-blue-50" },
                { label: "Manage Users", href: "/users", icon: Users, color: "text-emerald-600 bg-emerald-50" },
              ].map((a) => (
                <a
                  key={a.href}
                  href={a.href}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/60 transition-colors group"
                >
                  <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", a.color.split(" ")[1])}>
                    <a.icon size={16} className={a.color.split(" ")[0]} />
                  </div>
                  <span className="text-sm font-medium">{a.label}</span>
                  <ArrowUpRight size={14} className="ml-auto text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-5 text-white">
            <Zap size={24} className="mb-3 text-yellow-300" />
            <p className="font-bold text-lg">10-min Delivery</p>
            <p className="text-sm text-white/70 mt-1">Zappy Commerce powers lightning-fast grocery delivery across your city.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
