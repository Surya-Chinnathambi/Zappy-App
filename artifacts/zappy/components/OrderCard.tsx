import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Order } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";

const PRIMARY = "#0C831F";

type StatusKey = "processing" | "confirmed" | "out_for_delivery" | "delivered" | "cancelled";

const STATUS_STEPS: { key: StatusKey; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { key: "processing", label: "Placed", icon: "clipboard" },
  { key: "confirmed", label: "Confirmed", icon: "check-circle" },
  { key: "out_for_delivery", label: "On the way", icon: "truck" },
  { key: "delivered", label: "Delivered", icon: "home" },
];

const STATUS_CONFIG: Record<string, { label: string; icon: keyof typeof Feather.glyphMap; color: string; bg: string }> = {
  processing: { label: "Order Placed", icon: "clock", color: "#D97706", bg: "#FEF3C7" },
  confirmed: { label: "Confirmed", icon: "check-circle", color: "#2563EB", bg: "#DBEAFE" },
  out_for_delivery: { label: "Out for Delivery", icon: "truck", color: "#EA580C", bg: "#FFEDD5" },
  delivered: { label: "Delivered", icon: "check-circle", color: PRIMARY, bg: "#DCFCE7" },
  cancelled: { label: "Cancelled", icon: "x-circle", color: "#DC2626", bg: "#FEE2E2" },
};

function getStepIndex(status: string): number {
  const map: Record<string, number> = { processing: 0, confirmed: 1, out_for_delivery: 2, delivered: 3 };
  return map[status] ?? -1;
}

function DeliveryTracker({ status }: { status: string }) {
  if (status === "cancelled") return null;
  const activeStep = getStepIndex(status);

  return (
    <View style={s.trackerWrap}>
      {STATUS_STEPS.map((step, i) => {
        const isCompleted = i <= activeStep;
        const isActive = i === activeStep;
        const isLast = i === STATUS_STEPS.length - 1;

        return (
          <View key={step.key} style={s.stepGroup}>
            <View style={s.stepCol}>
              {/* Node */}
              <View
                style={[
                  s.stepNode,
                  isCompleted
                    ? { backgroundColor: PRIMARY, borderColor: PRIMARY }
                    : { backgroundColor: "#fff", borderColor: "#E5E7EB" },
                  isActive && s.stepNodeActive,
                ]}
              >
                <Feather
                  name={isCompleted ? "check" : step.icon}
                  size={10}
                  color={isCompleted ? "#fff" : "#9CA3AF"}
                />
              </View>
              {/* Connector line */}
              {!isLast && (
                <View
                  style={[
                    s.stepLine,
                    { backgroundColor: i < activeStep ? PRIMARY : "#E5E7EB" },
                  ]}
                />
              )}
            </View>
            {/* Label */}
            <Text
              style={[
                s.stepLabel,
                isActive && { color: PRIMARY, fontFamily: "Inter_700Bold" },
                !isCompleted && !isActive && { color: "#9CA3AF" },
              ]}
            >
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function OrderCard({ order }: { order: Order }) {
  const colors = useColors();
  const config = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.processing;
  const date = new Date(order.date);
  const dateStr = date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const timeStr = date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const isActive = ["processing", "confirmed", "out_for_delivery"].includes(order.status);
  const isCancelled = order.status === "cancelled";

  return (
    <Pressable
      onPress={() => router.push(`/order/${order.id}`)}
      style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      {/* ── Top bar: active status ── */}
      {isActive && (
        <View style={[s.liveBar, { backgroundColor: config.bg, borderBottomColor: config.color + "30" }]}>
          <View style={[s.liveDot, { backgroundColor: config.color }]} />
          <Text style={[s.liveText, { color: config.color }]}>
            {order.status === "out_for_delivery"
              ? "Rider is heading your way!"
              : order.status === "confirmed"
              ? "Order is being prepared..."
              : "Order received · Processing"}
          </Text>
          {order.estimatedTime && (
            <View style={[s.etaBadge, { backgroundColor: config.color }]}>
              <Text style={s.etaText}>{order.estimatedTime}</Text>
            </View>
          )}
        </View>
      )}

      <View style={s.body}>
        {/* ── Row 1: Order ID + Amount ── */}
        <View style={s.topRow}>
          <View>
            <Text style={[s.orderId, { color: colors.foreground }]}>
              Order #{order.id.slice(-8).toUpperCase()}
            </Text>
            <Text style={[s.dateText, { color: colors.mutedForeground }]}>
              {dateStr} · {timeStr}
            </Text>
          </View>
          <View style={s.rightCol}>
            <Text style={[s.totalAmount, { color: colors.foreground }]}>₹{order.total}</Text>
            <View style={[s.statusBadge, { backgroundColor: config.bg }]}>
              <Feather name={config.icon} size={10} color={config.color} />
              <Text style={[s.statusText, { color: config.color }]}>{config.label}</Text>
            </View>
          </View>
        </View>

        {/* ── Delivery tracker ── */}
        {!isCancelled && (
          <View style={[s.trackerCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <DeliveryTracker status={order.status} />
          </View>
        )}

        {/* ── Items preview ── */}
        <View style={s.itemsRow}>
          {order.items.slice(0, 4).map((item, i) => (
            item.image ? (
              <View key={item.id} style={s.itemThumb}>
                <Image source={{ uri: item.image }} style={s.itemImg} />
                {item.quantity > 1 && (
                  <View style={s.qtyBadge}>
                    <Text style={s.qtyText}>×{item.quantity}</Text>
                  </View>
                )}
              </View>
            ) : (
              <View key={item.id} style={[s.itemChip, { backgroundColor: colors.muted }]}>
                <Text style={[s.itemChipText, { color: colors.foreground }]} numberOfLines={1}>
                  {item.quantity}× {item.name.split(" ").slice(0, 2).join(" ")}
                </Text>
              </View>
            )
          ))}
          {order.items.length > 4 && (
            <View style={[s.moreChip, { backgroundColor: PRIMARY + "15" }]}>
              <Text style={[s.moreText, { color: PRIMARY }]}>+{order.items.length - 4}</Text>
            </View>
          )}
        </View>

        {/* ── Footer: address + action ── */}
        <View style={[s.footer, { borderTopColor: colors.border }]}>
          <View style={s.addressRow}>
            <Feather name="map-pin" size={11} color={colors.mutedForeground} />
            <Text style={[s.addressText, { color: colors.mutedForeground }]} numberOfLines={1}>
              {order.address || "No address"}
            </Text>
          </View>
          <View style={[s.viewBtn, { backgroundColor: isCancelled ? colors.muted : PRIMARY + "12", borderColor: isCancelled ? colors.border : PRIMARY + "30" }]}>
            <Text style={[s.viewBtnText, { color: isCancelled ? colors.mutedForeground : PRIMARY }]}>
              {isActive ? "Track" : "Details"}
            </Text>
            <Feather name="chevron-right" size={12} color={isCancelled ? colors.mutedForeground : PRIMARY} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    overflow: "hidden",
    ...(Platform.OS === "web"
      ? { boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }
      : { elevation: 2, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }),
  },
  liveBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  liveText: { flex: 1, fontSize: 12, fontFamily: "Inter_600SemiBold" },
  etaBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  etaText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },

  body: { padding: 14 },

  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 },
  orderId: { fontSize: 14, fontFamily: "Inter_700Bold" },
  dateText: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 3 },
  rightCol: { alignItems: "flex-end", gap: 6 },
  totalAmount: { fontSize: 18, fontFamily: "Inter_700Bold" },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: 10, fontFamily: "Inter_700Bold" },

  /* ── Tracker ── */
  trackerCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  trackerWrap: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  stepGroup: { flex: 1, alignItems: "center", gap: 4 },
  stepCol: { alignItems: "center", width: "100%", position: "relative" },
  stepNode: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  stepNodeActive: {
    borderColor: PRIMARY,
    backgroundColor: PRIMARY,
    ...(Platform.OS === "web"
      ? { boxShadow: `0 0 0 4px rgba(12,131,31,0.2)` }
      : { shadowColor: PRIMARY, shadowOpacity: 0.4, shadowRadius: 6, shadowOffset: { width: 0, height: 0 }, elevation: 4 }),
  },
  stepLine: {
    position: "absolute",
    top: 11,
    left: "50%",
    right: "-50%",
    height: 2,
    zIndex: 1,
  },
  stepLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    color: PRIMARY,
    textAlign: "center",
    marginTop: 4,
  },

  /* ── Items ── */
  itemsRow: { flexDirection: "row", gap: 8, flexWrap: "wrap", marginBottom: 12 },
  itemThumb: { position: "relative" },
  itemImg: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#F5F5F5",
  },
  qtyBadge: {
    position: "absolute",
    bottom: -2,
    right: -4,
    backgroundColor: PRIMARY,
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  qtyText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold" },
  itemChip: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    maxWidth: 110,
    justifyContent: "center",
  },
  itemChipText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  moreChip: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  moreText: { fontSize: 13, fontFamily: "Inter_700Bold" },

  /* ── Footer ── */
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    borderTopWidth: 1,
  },
  addressRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: 5, marginRight: 12 },
  addressText: { flex: 1, fontSize: 11, fontFamily: "Inter_400Regular" },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  viewBtnText: { fontSize: 12, fontFamily: "Inter_700Bold" },
});
