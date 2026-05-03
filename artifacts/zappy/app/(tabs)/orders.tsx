import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EmptyState } from "@/components/EmptyState";
import { OrderCard } from "@/components/OrderCard";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";

type FilterStatus = "all" | "processing" | "confirmed" | "out_for_delivery" | "delivered" | "cancelled";

const FILTERS: { key: FilterStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "processing", label: "Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "out_for_delivery", label: "On the way" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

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
    if (isLoggedIn && token) {
      doRefresh();
    }
  }, [isLoggedIn, token]);

  const filtered = filter === "all"
    ? orders
    : orders.filter((o) => o.status === filter);

  const activeOrders = orders.filter((o) =>
    ["processing", "confirmed", "out_for_delivery"].includes(o.status)
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>My Orders</Text>
            {orders.length > 0 && (
              <Text style={styles.subtitle}>
                {orders.length} order{orders.length !== 1 ? "s" : ""}
              </Text>
            )}
          </View>
          {isLoggedIn && (
            <Pressable onPress={doRefresh} style={styles.refreshBtn}>
              {refreshing
                ? <ActivityIndicator size="small" color="#fff" />
                : <Feather name="refresh-cw" size={18} color="#fff" />
              }
            </Pressable>
          )}
        </View>
      </View>

      {orders.length === 0 ? (
        <EmptyState
          icon="package"
          title="No orders yet"
          subtitle={isLoggedIn ? "Place your first order and track it here" : "Login to see your orders"}
          action={isLoggedIn
            ? { label: "Start Shopping", onPress: () => router.push("/(tabs)/search") }
            : { label: "Login", onPress: () => router.push("/(tabs)/profile") }
          }
        />
      ) : (
        <>
          {/* Active order banner */}
          {activeOrders.length > 0 && (
            <Pressable
              onPress={() => router.push(`/order/${activeOrders[0].id}`)}
              style={[styles.activeBanner, { backgroundColor: colors.primary }]}
            >
              <View style={styles.activeDot} />
              <Text style={styles.activeBannerText}>
                {activeOrders.length === 1
                  ? `Order #${activeOrders[0].id.slice(-6).toUpperCase()} is active`
                  : `${activeOrders.length} active orders`}
              </Text>
              <Feather name="arrow-right" size={16} color="#fff" />
            </Pressable>
          )}

          {/* Filter chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {FILTERS.map((f) => {
              const count = f.key === "all" ? orders.length : orders.filter((o) => o.status === f.key).length;
              if (f.key !== "all" && count === 0) return null;
              return (
                <Pressable
                  key={f.key}
                  onPress={() => setFilter(f.key)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: filter === f.key ? colors.primary : colors.card,
                      borderColor: filter === f.key ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.filterText, { color: filter === f.key ? "#fff" : colors.mutedForeground }]}>
                    {f.label}
                  </Text>
                  {count > 0 && f.key !== "all" && (
                    <View style={[styles.filterCount, { backgroundColor: filter === f.key ? "rgba(255,255,255,0.3)" : colors.muted }]}>
                      <Text style={[styles.filterCountText, { color: filter === f.key ? "#fff" : colors.mutedForeground }]}>
                        {count}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>

          <FlatList
            data={filtered}
            keyExtractor={(o) => o.id}
            contentContainerStyle={{ padding: 16, paddingBottom: bottomPad + 90 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyFilter}>
                <Feather name="inbox" size={36} color={colors.mutedForeground} />
                <Text style={[styles.emptyFilterText, { color: colors.mutedForeground }]}>
                  No {FILTERS.find((f) => f.key === filter)?.label.toLowerCase()} orders
                </Text>
              </View>
            }
            renderItem={({ item }) => <OrderCard order={item} />}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: "#0C831F",
    ...(Platform.OS === "web" ? { boxShadow: "0 2px 12px rgba(12,131,31,0.25)" } as any : { elevation: 6 }),
  },
  headerRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2, color: "rgba(255,255,255,0.8)" },
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  activeBanner: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#FBBF24" },
  activeBannerText: { flex: 1, color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  filterRow: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  filterChip: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 7 },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  filterCount: { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 1 },
  filterCountText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  emptyFilter: { alignItems: "center", paddingTop: 48, gap: 10 },
  emptyFilterText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
