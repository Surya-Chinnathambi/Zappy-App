import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EmptyState } from "@/components/EmptyState";
import { OrderCard } from "@/components/OrderCard";
import { useAuth } from "@/context/AuthContext";
import { useCart, Order } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";

const PRIMARY = "#0C831F";

type FilterStatus = "all" | "active" | "delivered" | "cancelled";

const FILTERS: { key: FilterStatus; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { key: "all", label: "All", icon: "list" },
  { key: "active", label: "Active", icon: "zap" },
  { key: "delivered", label: "Delivered", icon: "check-circle" },
  { key: "cancelled", label: "Cancelled", icon: "x-circle" },
];

function groupOrdersByTime(orders: Order[]): { title: string; data: Order[] }[] {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 86400000;
  const weekStart = todayStart - 6 * 86400000;

  const groups: Record<string, Order[]> = {
    Today: [],
    Yesterday: [],
    "This Week": [],
    Older: [],
  };

  for (const order of orders) {
    const t = new Date(order.date).getTime();
    if (t >= todayStart) groups["Today"].push(order);
    else if (t >= yesterdayStart) groups["Yesterday"].push(order);
    else if (t >= weekStart) groups["This Week"].push(order);
    else groups["Older"].push(order);
  }

  return Object.entries(groups)
    .filter(([, data]) => data.length > 0)
    .map(([title, data]) => ({ title, data }));
}

function ActiveOrderBanner({ order }: { order: Order }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const statusLabel =
    order.status === "out_for_delivery" ? "Rider is heading your way!" :
    order.status === "confirmed" ? "Being prepared in kitchen" :
    "Order received & processing";

  const statusColor =
    order.status === "out_for_delivery" ? "#EA580C" :
    order.status === "confirmed" ? "#2563EB" : "#D97706";

  return (
    <Pressable
      onPress={() => router.push(`/order/${order.id}`)}
      style={styles.activeBanner}
    >
      {/* Left pulse */}
      <View style={styles.activeBannerLeft}>
        <Animated.View style={[styles.activePulseOuter, { transform: [{ scale: pulseAnim }], borderColor: statusColor + "40" }]} />
        <View style={[styles.activePulseInner, { backgroundColor: statusColor }]} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.activeBannerOrderId}>
          Order #{order.id.slice(-8).toUpperCase()}
        </Text>
        <Text style={styles.activeBannerStatus}>{statusLabel}</Text>
      </View>

      <View style={styles.activeBannerRight}>
        {order.estimatedTime && (
          <View style={[styles.etaBadge, { backgroundColor: statusColor }]}>
            <Feather name="clock" size={10} color="#fff" />
            <Text style={styles.etaBadgeText}>{order.estimatedTime}</Text>
          </View>
        )}
        <View style={styles.trackBtn}>
          <Text style={styles.trackBtnText}>Track</Text>
          <Feather name="chevron-right" size={12} color={PRIMARY} />
        </View>
      </View>
    </Pressable>
  );
}

function SummaryStats({ orders }: { orders: Order[] }) {
  const colors = useColors();
  const delivered = orders.filter((o) => o.status === "delivered").length;
  const totalSpent = orders.filter((o) => o.status === "delivered").reduce((s, o) => s + o.total, 0);
  const active = orders.filter((o) => ["processing", "confirmed", "out_for_delivery"].includes(o.status)).length;

  return (
    <View style={styles.statsRow}>
      {[
        { label: "Total Orders", value: String(orders.length), icon: "shopping-bag", color: "#7C3AED" },
        { label: "Delivered", value: String(delivered), icon: "check-circle", color: PRIMARY },
        { label: "Active", value: String(active), icon: "zap", color: "#EA580C" },
        { label: "Total Spent", value: `₹${totalSpent}`, icon: "tag", color: "#0284C7" },
      ].map((stat) => (
        <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.statIcon, { backgroundColor: stat.color + "15" }]}>
            <Feather name={stat.icon as any} size={14} color={stat.color} />
          </View>
          <Text style={[styles.statValue, { color: colors.foreground }]}>{stat.value}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}

export default function OrdersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { orders, refreshOrders } = useCart();
  const { token, isLoggedIn } = useAuth();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [refreshing, setRefreshing] = useState(false);

  const doRefresh = useCallback(async () => {
    if (!token) return;
    setRefreshing(true);
    await refreshOrders(token);
    setRefreshing(false);
  }, [token, refreshOrders]);

  useEffect(() => {
    if (isLoggedIn && token) doRefresh();
  }, [isLoggedIn, token]);

  const activeOrders = orders.filter((o) =>
    ["processing", "confirmed", "out_for_delivery"].includes(o.status)
  );

  const filteredOrders = (() => {
    if (filter === "all") return orders;
    if (filter === "active") return orders.filter((o) => ["processing", "confirmed", "out_for_delivery"].includes(o.status));
    if (filter === "delivered") return orders.filter((o) => o.status === "delivered");
    if (filter === "cancelled") return orders.filter((o) => o.status === "cancelled");
    return orders;
  })();

  const sections = groupOrdersByTime(filteredOrders);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* ── Green Header ── */}
      <View style={[styles.header, { paddingTop: topPad + 10 }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>My Orders</Text>
            <Text style={styles.headerSub}>
              {orders.length} order{orders.length !== 1 ? "s" : ""} · Tap to track
            </Text>
          </View>
          {isLoggedIn && (
            <Pressable onPress={doRefresh} style={styles.refreshBtn}>
              {refreshing
                ? <ActivityIndicator size="small" color="#fff" />
                : <Feather name="refresh-cw" size={18} color="#fff" />}
            </Pressable>
          )}
        </View>

        {/* Filter tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((f) => {
            const count =
              f.key === "all" ? orders.length :
              f.key === "active" ? activeOrders.length :
              f.key === "delivered" ? orders.filter((o) => o.status === "delivered").length :
              orders.filter((o) => o.status === "cancelled").length;
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? "#fff" : "rgba(255,255,255,0.15)",
                    borderColor: active ? "#fff" : "rgba(255,255,255,0.25)",
                  },
                ]}
              >
                <Feather
                  name={f.icon}
                  size={12}
                  color={active ? PRIMARY : "rgba(255,255,255,0.85)"}
                />
                <Text style={[styles.filterText, { color: active ? PRIMARY : "rgba(255,255,255,0.9)" }]}>
                  {f.label}
                </Text>
                {count > 0 && (
                  <View style={[styles.filterBadge, { backgroundColor: active ? PRIMARY : "rgba(255,255,255,0.3)" }]}>
                    <Text style={[styles.filterBadgeText, { color: active ? "#fff" : "#fff" }]}>{count}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {orders.length === 0 ? (
        <EmptyState
          icon="package"
          title="No orders yet"
          subtitle={isLoggedIn ? "Place your first order and track it here" : "Login to see your orders"}
          action={
            isLoggedIn
              ? { label: "Start Shopping", onPress: () => router.push("/(tabs)/search") }
              : { label: "Login", onPress: () => router.push("/(tabs)/profile") }
          }
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(o) => o.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: bottomPad + 90 }}
          ListHeaderComponent={
            <>
              <SummaryStats orders={orders} />

              {/* Active orders live feed */}
              {activeOrders.length > 0 && filter !== "delivered" && filter !== "cancelled" && (
                <View style={styles.activeFeedWrap}>
                  <View style={styles.activeFeedHeader}>
                    <View style={styles.livePill}>
                      <View style={styles.liveDot} />
                      <Text style={styles.livePillText}>LIVE</Text>
                    </View>
                    <Text style={[styles.activeFeedTitle, { color: colors.foreground }]}>
                      {activeOrders.length} Active Order{activeOrders.length !== 1 ? "s" : ""}
                    </Text>
                  </View>
                  {activeOrders.map((o) => (
                    <ActiveOrderBanner key={o.id} order={o} />
                  ))}
                </View>
              )}
            </>
          }
          renderSectionHeader={({ section }) => (
            <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
              <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{section.title}</Text>
              <View style={[styles.sectionLine, { backgroundColor: colors.border }]} />
            </View>
          )}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 16 }}>
              <OrderCard order={item} />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyFilter}>
              <Feather name="inbox" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.foreground }]}>No orders here</Text>
              <Text style={[styles.emptySubtext, { color: colors.mutedForeground }]}>
                Try a different filter above
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  /* ── Header ── */
  header: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 14,
    ...(Platform.OS === "web"
      ? { boxShadow: "0 2px 16px rgba(12,131,31,0.3)" } as any
      : { elevation: 8, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10 }),
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.75)", marginTop: 3 },
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  /* ── Filter chips (on header) ── */
  filterRow: { flexDirection: "row", gap: 8 },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  filterText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  filterBadge: {
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 18,
    alignItems: "center",
  },
  filterBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold" },

  /* ── Stats ── */
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 10,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    gap: 4,
    ...(Platform.OS === "web"
      ? { boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }
      : { elevation: 1 }),
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 15, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 9, fontFamily: "Inter_500Medium", textAlign: "center" },

  /* ── Active feed ── */
  activeFeedWrap: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "#BBF7D0",
    backgroundColor: "#F0FDF4",
  },
  activeFeedHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#BBF7D0",
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#EF4444",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#fff" },
  livePillText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  activeFeedTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },

  /* ── Active banner ── */
  activeBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#BBF7D0",
  },
  activeBannerLeft: { width: 28, height: 28, alignItems: "center", justifyContent: "center" },
  activePulseOuter: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
  },
  activePulseInner: { width: 12, height: 12, borderRadius: 6 },
  activeBannerOrderId: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#111" },
  activeBannerStatus: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#555", marginTop: 2 },
  activeBannerRight: { gap: 6, alignItems: "flex-end" },
  etaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  etaBadgeText: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold" },
  trackBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: PRIMARY + "18",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: PRIMARY + "30",
  },
  trackBtnText: { fontSize: 11, fontFamily: "Inter_700Bold", color: PRIMARY },

  /* ── Section header ── */
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionTitle: { fontSize: 11, fontFamily: "Inter_700Bold", textTransform: "uppercase", letterSpacing: 0.8 },
  sectionLine: { flex: 1, height: 1 },

  /* ── Empty ── */
  emptyFilter: { alignItems: "center", paddingTop: 48, gap: 10 },
  emptyText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  emptySubtext: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
