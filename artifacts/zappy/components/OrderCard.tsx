import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Order } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";

const STATUS_CONFIG: Record<string, { label: string; icon: keyof typeof Feather.glyphMap; color: string }> = {
  processing: { label: "Order Placed", icon: "clock", color: "#F8BE03" },
  confirmed: { label: "Confirmed", icon: "check-circle", color: "#3B82F6" },
  out_for_delivery: { label: "Out for Delivery", icon: "truck", color: "#F97316" },
  delivered: { label: "Delivered", icon: "check-circle", color: "#0C831F" },
  cancelled: { label: "Cancelled", icon: "x-circle", color: "#EF4444" },
};

export function OrderCard({ order }: { order: Order }) {
  const colors = useColors();
  const config = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.processing;
  const date = new Date(order.date);
  const dateStr = date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeStr = date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const isActive = order.status === "processing" || order.status === "confirmed" || order.status === "out_for_delivery";

  return (
    <Pressable
      onPress={() => router.push(`/order/${order.id}`)}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      {/* Active order pulse indicator */}
      {isActive && (
        <View style={[styles.activeBanner, { backgroundColor: config.color + "15", borderBottomColor: config.color + "30" }]}>
          <View style={[styles.activeDot, { backgroundColor: config.color }]} />
          <Text style={[styles.activeText, { color: config.color }]}>
            {order.status === "out_for_delivery" ? "Rider is on the way!" :
             order.status === "confirmed" ? "Being prepared..." :
             "Order received"}
          </Text>
          {order.estimatedTime && (
            <Text style={[styles.etaText, { color: config.color }]}>ETA: {order.estimatedTime}</Text>
          )}
        </View>
      )}

      <View style={styles.body}>
        <View style={styles.header}>
          <View style={styles.orderInfo}>
            <Text style={[styles.orderId, { color: colors.foreground }]}>
              Order #{order.id.slice(-6).toUpperCase()}
            </Text>
            <Text style={[styles.date, { color: colors.mutedForeground }]}>
              {dateStr} · {timeStr}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: config.color + "20" }]}>
            <Feather name={config.icon} size={12} color={config.color} />
            <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.items}>
          {order.items.slice(0, 3).map((item) => (
            <Text key={item.id} style={[styles.itemText, { color: colors.mutedForeground }]}>
              {item.quantity}× {item.name}
            </Text>
          ))}
          {order.items.length > 3 && (
            <Text style={[styles.itemText, { color: colors.mutedForeground }]}>
              +{order.items.length - 3} more items
            </Text>
          )}
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.footer}>
          <View style={styles.deliveryRow}>
            <Feather name="map-pin" size={13} color={colors.mutedForeground} />
            <Text style={[styles.address, { color: colors.mutedForeground }]} numberOfLines={1}>
              {order.address}
            </Text>
          </View>
          <View style={styles.footerRight}>
            <Text style={[styles.total, { color: colors.foreground }]}>₹{order.total}</Text>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    overflow: "hidden",
  },
  activeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  activeText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  etaText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  body: { padding: 14 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  orderInfo: {},
  orderId: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  date: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  items: { gap: 3 },
  itemText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deliveryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flex: 1,
    marginRight: 10,
  },
  address: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  footerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  total: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
});
