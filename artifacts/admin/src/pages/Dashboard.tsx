import { useEffect, useState } from "react";
import {
  Users, Package, ShoppingBag, TrendingUp, Clock,
  ArrowUpRight, Zap, CheckCircle2, AlertCircle, Truck,
  ExternalLink,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { api, Stats, AdminOrder } from "@/lib/api";
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "@/lib/utils";
import { cn } from "@/lib/utils";

const ZAPPY_APP_URL = "/";

const STATUS_ICON: Record<string, any> = {
  processing: AlertCircle,
  confirmed: CheckCircle2,
  out_for_delivery: Truck,
  delivered: CheckCircle2,
  cancelled: AlertCircle,
};

const PIE_COLORS = ["#8B5CF6", "#10B981", "#3B82F6", "#F59E0B", "#EF4444"];

function buildTimelineData(orders: AdminOrder[]) {
  const days: Record<string, { label: string; revenue: number; orders: number }> = {};
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    const label = d.toLocaleDateString("en", { weekday: "short" });
    days[key] = { label, revenue: 0, orders: 0 };
  }
  for (const o of orders) {
    const key = (o.createdAt ?? "").split("T")[0];
    if (days[key]) {
      days[key].revenue += Number(o.total);
      days[key].orders += 1;
    }
  }
  return Object.values(days).map((d) => ({ day: d.label, revenue: d.revenue, orders: d.orders }));
}

export function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [allOrders, setAllOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.stats(), api.getOrders()])
      .then(([s, orders]) => { setStats(s); setAllOrders(orders); })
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-card border rounded-2xl p-5 h-64 animate-pulse" />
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

  const revenueData = buildTimelineData(allOrders);

  const statusData = ["processing", "confirmed", "out_for_delivery", "delivered", "cancelled"].map((s) => ({
    name: ORDER_STATUS_LABELS[s] ?? s,
    value: (stats?.recentOrders ?? []).filter((o) => o.status === s).length,
  })).filter((d) => d.value > 0);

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

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Welcome back! Here's your store overview.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <a
            href={ZAPPY_APP_URL}
            className="flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-emerald-100 transition-colors"
          >
            <ExternalLink size={15} />
            View App
          </a>
          <div className="flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 rounded-xl px-4 py-2.5 text-sm font-semibold">
            <Zap size={15} />
            Zappy Commerce
          </div>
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

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Area Chart */}
        <div className="lg:col-span-2 bg-card border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold">Revenue This Week</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Daily revenue breakdown</p>
            </div>
            <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2.5 py-1 rounded-full">
              {formatCurrency(stats?.revenue ?? 0)} total
            </span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0C831F" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#0C831F" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
              <Tooltip
                formatter={(val: number) => [`₹${val.toLocaleString("en-IN")}`, "Revenue"]}
                contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#0C831F" strokeWidth={2} fill="url(#revGrad)" dot={{ r: 3, fill: "#0C831F" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Orders Pie Chart */}
        <div className="bg-card border rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="font-semibold">Order Status</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Distribution of recent orders</p>
          </div>
          {statusData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground text-sm gap-2">
              <ShoppingBag size={32} className="opacity-30" />
              No orders yet
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={60}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {statusData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-muted-foreground">{d.name}</span>
                    </div>
                    <span className="font-semibold">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Orders Bar Chart + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Daily Orders Bar Chart */}
        <div className="bg-card border rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="font-semibold">Orders This Week</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Daily order volume</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={revenueData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }}
                formatter={(val: number) => [val, "Orders"]}
              />
              <Bar dataKey="orders" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Orders */}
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
      </div>

      {/* Bottom row: Quick actions + promo */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Add Product", href: "/products", icon: Package, color: "text-orange-600 bg-orange-50" },
              { label: "View Orders", href: "/orders", icon: ShoppingBag, color: "text-violet-600 bg-violet-50" },
              { label: "Add Category", href: "/categories", icon: Package, color: "text-blue-600 bg-blue-50" },
              { label: "Manage Users", href: "/users", icon: Users, color: "text-emerald-600 bg-emerald-50" },
            ].map((a) => (
              <a
                key={a.href}
                href={a.href}
                className="flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-muted/60 border transition-colors group text-center"
              >
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", a.color.split(" ")[1])}>
                  <a.icon size={18} className={a.color.split(" ")[0]} />
                </div>
                <span className="text-xs font-medium leading-tight">{a.label}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-5 text-white flex flex-col justify-between">
          <div>
            <Zap size={24} className="mb-3 text-yellow-300" />
            <p className="font-bold text-lg">10-min Delivery</p>
            <p className="text-sm text-white/70 mt-1">Zappy Commerce powers lightning-fast grocery delivery.</p>
          </div>
          <a
            href={ZAPPY_APP_URL}
            className="mt-4 flex items-center gap-2 bg-white/20 hover:bg-white/30 transition-colors rounded-xl px-4 py-2.5 text-sm font-semibold w-fit"
          >
            <ExternalLink size={14} />
            Open App
          </a>
        </div>
      </div>
    </div>
  );
}
