import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Order } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";

const statusConfig = {
  processing: { label: "Order Placed", icon: "clock" as const, color: "#F8BE03" },
  out_for_delivery: { label: "Out for Delivery", icon: "truck" as const, color: "#2196F3" },
  delivered: { label: "Delivered", icon: "check-circle" as const, color: "#0C831F" },
  cancelled: { label: "Cancelled", icon: "x-circle" as const, color: "#D9001B" },
};

export function OrderCard({ order }: { order: Order }) {
  const colors = useColors();
  const config = statusConfig[order.status];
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

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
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
            {item.quantity}x {item.name}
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
        <Text style={[styles.total, { color: colors.foreground }]}>₹{order.total}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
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
  items: {
    gap: 3,
  },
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
  total: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
});
