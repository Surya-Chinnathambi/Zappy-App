import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";

const STATUS_STEPS = [
  { key: "processing", label: "Order Placed", icon: "file-text" as const, desc: "Your order has been received" },
  { key: "confirmed", label: "Confirmed", icon: "check-circle" as const, desc: "Store is preparing your order" },
  { key: "out_for_delivery", label: "Out for Delivery", icon: "truck" as const, desc: "Rider is on the way to you" },
  { key: "delivered", label: "Delivered", icon: "home" as const, desc: "Order delivered successfully" },
];

const STATUS_ORDER = ["processing", "confirmed", "out_for_delivery", "delivered"];

function getStepIndex(status: string) {
  const idx = STATUS_ORDER.indexOf(status);
  return idx === -1 ? 0 : idx;
}

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { orders, addToCart, cancelOrder } = useCart();
  const { token } = useAuth();
  const order = orders.find((o) => o.id === id);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [ratingStars, setRatingStars] = useState(0);
  const [ratingComment, setRatingComment] = useState("");
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = () => {
    Alert.alert(
      "Cancel Order",
      "Are you sure you want to cancel this order?",
      [
        { text: "Keep Order", style: "cancel" },
        {
          text: "Cancel Order",
          style: "destructive",
          onPress: async () => {
            setCancelling(true);
            try {
              await cancelOrder(order!.id, token);
            } finally {
              setCancelling(false);
            }
          },
        },
      ]
    );
  };

  const submitRating = () => {
    if (ratingStars === 0) {
      Alert.alert("Select Rating", "Please tap a star to rate your order.");
      return;
    }
    setRatingSubmitted(true);
    setShowRateModal(false);
    Alert.alert("Thank You! 🎉", "Your feedback helps us improve. We're glad you ordered with Zappy!");
  };

  if (!order) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Order Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centered}>
          <Feather name="package" size={48} color={colors.mutedForeground} />
          <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Order not found</Text>
          <Pressable onPress={() => router.back()} style={[styles.backOrderBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.backOrderBtnText}>Go Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const isCancelled = order.status === "cancelled";
  const stepIndex = isCancelled ? -1 : getStepIndex(order.status);
  const date = new Date(order.date);

  const statusColor = isCancelled ? "#EF4444"
    : order.status === "delivered" ? "#16A34A"
    : order.status === "out_for_delivery" ? "#3B82F6"
    : "#F8BE03";

  const handleReorder = () => {
    order.items.forEach((item) => {
      for (let i = 0; i < item.quantity; i++) {
        addToCart(item);
      }
    });
    router.push("/(tabs)/cart");
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Order Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 24 }}
      >
        {/* Order ID & Date */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.orderIdRow}>
            <View>
              <Text style={[styles.orderIdLabel, { color: colors.mutedForeground }]}>Order ID</Text>
              <Text style={[styles.orderId, { color: colors.foreground }]}>
                #{order.id.slice(-8).toUpperCase()}
              </Text>
            </View>
            <View style={[styles.statusPill, { backgroundColor: statusColor + "20" }]}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusPillText, { color: statusColor }]}>
                {isCancelled ? "Cancelled" : STATUS_STEPS[stepIndex]?.label ?? order.status}
              </Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.dateRow}>
            <Feather name="calendar" size={13} color={colors.mutedForeground} />
            <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
              {date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              {" · "}
              {date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </Text>
          </View>
          {order.estimatedTime && !isCancelled && order.status !== "delivered" && (
            <View style={[styles.etaBadge, { backgroundColor: colors.accent }]}>
              <Feather name="zap" size={13} color={colors.primary} />
              <Text style={[styles.etaText, { color: colors.primary }]}>
                ETA: {order.estimatedTime}
              </Text>
            </View>
          )}
        </View>

        {/* Status Tracker */}
        {!isCancelled ? (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Order Tracking</Text>
            {STATUS_STEPS.map((step, idx) => {
              const isCompleted = idx <= stepIndex;
              const isActive = idx === stepIndex;
              const isLast = idx === STATUS_STEPS.length - 1;
              const stepColor = isCompleted ? colors.primary : colors.border;
              return (
                <View key={step.key} style={styles.stepRow}>
                  <View style={styles.stepLeft}>
                    <View style={[styles.stepCircle, {
                      backgroundColor: isCompleted ? colors.primary : colors.card,
                      borderColor: stepColor,
                      borderWidth: isCompleted ? 0 : 2,
                    }]}>
                      <Feather
                        name={step.icon}
                        size={14}
                        color={isCompleted ? "#fff" : colors.border}
                      />
                    </View>
                    {!isLast && (
                      <View style={[styles.stepLine, {
                        backgroundColor: idx < stepIndex ? colors.primary : colors.border,
                      }]} />
                    )}
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={[styles.stepLabel, {
                      color: isCompleted ? colors.foreground : colors.mutedForeground,
                      fontFamily: isActive ? "Inter_700Bold" : "Inter_500Medium",
                    }]}>{step.label}</Text>
                    <Text style={[styles.stepDesc, { color: colors.mutedForeground }]}>
                      {step.desc}
                    </Text>
                  </View>
                  {isActive && (
                    <View style={[styles.activeDot, { backgroundColor: colors.primary }]} />
                  )}
                </View>
              );
            })}
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: "#FEF2F2", borderColor: "#FECACA" }]}>
            <View style={styles.cancelRow}>
              <Feather name="x-circle" size={24} color="#EF4444" />
              <View>
                <Text style={[styles.cancelTitle, { color: "#991B1B" }]}>Order Cancelled</Text>
                <Text style={[styles.cancelDesc, { color: "#B91C1C" }]}>
                  This order has been cancelled
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Delivery Address */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Delivery Address</Text>
          <View style={styles.addressRow}>
            <View style={[styles.addrIcon, { backgroundColor: colors.accent }]}>
              <Feather name="map-pin" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.addressText, { color: colors.foreground }]}>{order.address}</Text>
          </View>
        </View>

        {/* Items */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Items ({order.items.length})
          </Text>
          {order.items.map((item, idx) => (
            <View key={`${item.id}-${idx}`} style={styles.itemRow}>
              <View style={[styles.itemQtyBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.itemQtyText}>{item.quantity}</Text>
              </View>
              <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={[styles.itemUnit, { color: colors.mutedForeground }]}>{item.unit}</Text>
              <Text style={[styles.itemPrice, { color: colors.foreground }]}>
                ₹{item.price * item.quantity}
              </Text>
            </View>
          ))}
        </View>

        {/* Bill Summary */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Bill Summary</Text>
          <View style={styles.billRow}>
            <Text style={[styles.billLabel, { color: colors.mutedForeground }]}>Item Total</Text>
            <Text style={[styles.billValue, { color: colors.foreground }]}>₹{order.subtotal}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={[styles.billLabel, { color: colors.mutedForeground }]}>Delivery Fee</Text>
            <Text style={[styles.billValue, { color: colors.foreground }]}>₹{order.deliveryFee}</Text>
          </View>
          {order.discount != null && order.discount > 0 && (
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: "#16A34A" }]}>Coupon Discount</Text>
              <Text style={[styles.billValue, { color: "#16A34A" }]}>−₹{order.discount}</Text>
            </View>
          )}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.billRow}>
            <Text style={[styles.billTotal, { color: colors.foreground }]}>Total Paid</Text>
            <Text style={[styles.billTotalValue, { color: colors.primary }]}>₹{order.total}</Text>
          </View>
        </View>

        {/* Rate Delivered Order */}
        {order.status === "delivered" && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {ratingSubmitted ? (
              <View style={styles.ratedRow}>
                <Feather name="check-circle" size={20} color="#16A34A" />
                <View>
                  <Text style={[styles.ratedTitle, { color: colors.foreground }]}>Thanks for your rating!</Text>
                  <Text style={[styles.ratedSub, { color: colors.mutedForeground }]}>
                    {"★".repeat(ratingStars)}{"☆".repeat(5 - ratingStars)} — We appreciate your feedback.
                  </Text>
                </View>
              </View>
            ) : (
              <>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Rate this Delivery</Text>
                <Text style={[styles.rateSubtitle, { color: colors.mutedForeground }]}>How was your experience?</Text>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Pressable key={star} onPress={() => setRatingStars(star)} hitSlop={6}>
                      <Text style={[styles.star, { color: star <= ratingStars ? "#F59E0B" : colors.border }]}>★</Text>
                    </Pressable>
                  ))}
                </View>
                {ratingStars > 0 && (
                  <TextInput
                    style={[styles.ratingInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                    placeholder="Add a comment (optional)..."
                    placeholderTextColor={colors.mutedForeground}
                    value={ratingComment}
                    onChangeText={setRatingComment}
                    multiline
                    numberOfLines={2}
                  />
                )}
                <Pressable
                  onPress={submitRating}
                  style={[styles.rateSubmitBtn, { backgroundColor: ratingStars > 0 ? colors.primary : colors.muted }]}
                >
                  <Feather name="star" size={14} color={ratingStars > 0 ? "#fff" : colors.mutedForeground} />
                  <Text style={[styles.rateSubmitText, { color: ratingStars > 0 ? "#fff" : colors.mutedForeground }]}>
                    Submit Rating
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        )}

        {/* Cancel Order button */}
        {(order.status === "processing" || order.status === "confirmed") && (
          <Pressable
            onPress={handleCancel}
            disabled={cancelling}
            style={[styles.cancelOrderBtn, { borderColor: "#EF4444", opacity: cancelling ? 0.5 : 1 }]}
          >
            <Feather name="x-circle" size={16} color="#EF4444" />
            <Text style={styles.cancelOrderText}>{cancelling ? "Cancelling..." : "Cancel Order"}</Text>
          </Pressable>
        )}

        {/* Reorder button */}
        <Pressable
          onPress={handleReorder}
          style={[styles.reorderBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="refresh-cw" size={16} color="#fff" />
          <Text style={styles.reorderText}>Order Again</Text>
        </Pressable>
      </ScrollView>

      {/* Rate modal (bottom sheet style) */}
      <Modal visible={showRateModal} animationType="slide" transparent onRequestClose={() => setShowRateModal(false)}>
        <View style={styles.rateModalOverlay}>
          <View style={[styles.rateModalSheet, { backgroundColor: colors.card }]}>
            <View style={styles.rateModalHandle} />
            <Text style={[styles.rateModalTitle, { color: colors.foreground }]}>Rate Your Order</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable key={star} onPress={() => setRatingStars(star)} hitSlop={8}>
                  <Text style={[styles.star, { color: star <= ratingStars ? "#F59E0B" : colors.border }]}>★</Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={submitRating} style={[styles.rateSubmitBtn, { backgroundColor: colors.primary }]}>
              <Text style={[styles.rateSubmitText, { color: "#fff" }]}>Submit</Text>
            </Pressable>
            <Pressable onPress={() => setShowRateModal(false)}>
              <Text style={[styles.rateModalCancel, { color: colors.mutedForeground }]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 12 },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFound: { fontSize: 16, fontFamily: "Inter_400Regular" },
  backOrderBtn: { borderRadius: 10, paddingHorizontal: 24, paddingVertical: 10 },
  backOrderBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  card: { borderRadius: 12, borderWidth: 1, padding: 16, marginHorizontal: 16, marginTop: 12 },
  orderIdRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  orderIdLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 2 },
  orderId: { fontSize: 16, fontFamily: "Inter_700Bold" },
  statusPill: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  statusDot: { width: 7, height: 7, borderRadius: 3.5 },
  statusPillText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  divider: { height: 1, marginVertical: 12 },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  dateText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  etaBadge: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, marginTop: 10, alignSelf: "flex-start" },
  etaText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 14 },
  stepRow: { flexDirection: "row", gap: 12, marginBottom: 4 },
  stepLeft: { alignItems: "center", width: 32 },
  stepCircle: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  stepLine: { width: 2, flex: 1, minHeight: 20, marginVertical: 4 },
  stepContent: { flex: 1, paddingBottom: 20, paddingTop: 4 },
  stepLabel: { fontSize: 14, marginBottom: 2 },
  stepDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
  activeDot: { width: 8, height: 8, borderRadius: 4, marginTop: 12 },
  cancelRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  cancelTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelDesc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  addressRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  addrIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  addressText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  itemRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  itemQtyBadge: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  itemQtyText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
  itemName: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  itemUnit: { fontSize: 11, fontFamily: "Inter_400Regular" },
  itemPrice: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  billRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  billLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  billValue: { fontSize: 14, fontFamily: "Inter_500Medium" },
  billTotal: { fontSize: 15, fontFamily: "Inter_700Bold" },
  billTotalValue: { fontSize: 16, fontFamily: "Inter_700Bold" },
  reorderBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, paddingVertical: 14, marginHorizontal: 16, marginTop: 16 },
  reorderText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cancelOrderBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, borderWidth: 1.5, paddingVertical: 13, marginHorizontal: 16, marginTop: 10 },
  cancelOrderText: { color: "#EF4444", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  starsRow: { flexDirection: "row", gap: 6, marginVertical: 12, justifyContent: "center" },
  star: { fontSize: 36 },
  rateSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 4 },
  ratingInput: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 10 },
  rateSubmitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, paddingVertical: 12 },
  rateSubmitText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  ratedRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  ratedTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  ratedSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },
  rateModalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  rateModalSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, gap: 16 },
  rateModalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#E5E7EB", alignSelf: "center", marginBottom: 4 },
  rateModalTitle: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  rateModalCancel: { textAlign: "center", fontSize: 14, fontFamily: "Inter_500Medium", paddingVertical: 8 },
});
