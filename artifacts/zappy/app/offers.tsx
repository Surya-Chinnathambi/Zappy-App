import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

interface Coupon {
  id: string;
  code: string;
  title: string;
  desc: string;
  discount: string;
  minOrder: number;
  expiry: string;
  type: "flat" | "percent" | "free_delivery";
  color: string;
  bgColor: string;
}

const COUPONS: Coupon[] = [
  {
    id: "1",
    code: "ZAPPY20",
    title: "20% off on first order",
    desc: "Get 20% off on your first order. Max discount ₹100.",
    discount: "20% OFF",
    minOrder: 199,
    expiry: "Valid till 31 May 2026",
    type: "percent",
    color: "#0C831F",
    bgColor: "#F0FDF4",
  },
  {
    id: "2",
    code: "FREEDEL",
    title: "Free Delivery",
    desc: "Get free delivery on your order above ₹149.",
    discount: "FREE DELIVERY",
    minOrder: 149,
    expiry: "Valid today only",
    type: "free_delivery",
    color: "#3B82F6",
    bgColor: "#EFF6FF",
  },
  {
    id: "3",
    code: "DAIRY20",
    title: "20% off on Dairy",
    desc: "Get 20% off on all Dairy & Breakfast products. Max ₹50.",
    discount: "20% OFF",
    minOrder: 99,
    expiry: "Valid till 15 May 2026",
    type: "percent",
    color: "#F97316",
    bgColor: "#FFF7ED",
  },
  {
    id: "4",
    code: "FLAT50",
    title: "Flat ₹50 off",
    desc: "Get a flat ₹50 discount on orders above ₹299.",
    discount: "₹50 OFF",
    minOrder: 299,
    expiry: "Valid till 20 May 2026",
    type: "flat",
    color: "#8B5CF6",
    bgColor: "#F5F3FF",
  },
  {
    id: "5",
    code: "WEEKEND30",
    title: "Weekend Special: 30% off",
    desc: "This weekend only — enjoy 30% off on all orders. Max ₹150.",
    discount: "30% OFF",
    minOrder: 249,
    expiry: "Sat–Sun only",
    type: "percent",
    color: "#CA8A04",
    bgColor: "#FEFCE8",
  },
];

export default function OffersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const [searchCode, setSearchCode] = useState("");
  const [applied, setApplied] = useState<string | null>(null);

  const filtered = searchCode.trim()
    ? COUPONS.filter((c) => c.code.toLowerCase().includes(searchCode.toLowerCase()))
    : COUPONS;

  const copyCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    Alert.alert("Copied!", `Code "${code}" copied to clipboard.`);
  };

  const applyCode = (code: string) => {
    setApplied(code);
    Alert.alert(
      "Coupon Applied! 🎉",
      `Code "${code}" has been applied. Discount will be reflected at checkout.`,
      [{ text: "Shop Now", onPress: () => router.push("/(tabs)/search") }]
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Offers & Coupons</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 24 }}
      >
        {/* Search input */}
        <View style={[styles.searchCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.searchRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Feather name="tag" size={16} color={colors.mutedForeground} />
            <TextInput
              style={[styles.searchInput, { color: colors.foreground }]}
              placeholder="Enter coupon code"
              placeholderTextColor={colors.mutedForeground}
              value={searchCode}
              onChangeText={setSearchCode}
              autoCapitalize="characters"
            />
            {searchCode.trim() && (
              <Pressable
                onPress={() => applyCode(searchCode.trim().toUpperCase())}
                style={[styles.applyInlineBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.applyInlineText}>Apply</Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* Applied banner */}
        {applied && (
          <View style={[styles.appliedBanner, { backgroundColor: "#F0FDF4", borderColor: "#BBF7D0" }]}>
            <Feather name="check-circle" size={16} color="#16A34A" />
            <Text style={[styles.appliedText, { color: "#15803D" }]}>
              Coupon <Text style={{ fontFamily: "Inter_700Bold" }}>{applied}</Text> applied!
            </Text>
            <Pressable onPress={() => setApplied(null)}>
              <Feather name="x" size={16} color="#16A34A" />
            </Pressable>
          </View>
        )}

        {/* Coupon list */}
        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>
          Available Coupons ({filtered.length})
        </Text>

        {filtered.map((coupon) => (
          <CouponCard
            key={coupon.id}
            coupon={coupon}
            colors={colors}
            isApplied={applied === coupon.code}
            onCopy={() => copyCode(coupon.code)}
            onApply={() => applyCode(coupon.code)}
          />
        ))}

        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="tag" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No coupons found</Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              Try a different code or check back later.
            </Text>
          </View>
        )}

        {/* How it works */}
        <View style={[styles.howCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.howTitle, { color: colors.foreground }]}>How coupons work</Text>
          {[
            { icon: "tag", text: "Copy or enter the coupon code" },
            { icon: "shopping-cart", text: "Add items to your cart" },
            { icon: "check", text: "Discount applies at checkout" },
          ].map((step, i) => (
            <View key={i} style={styles.howStep}>
              <View style={[styles.howIcon, { backgroundColor: colors.accent }]}>
                <Feather name={step.icon as any} size={14} color={colors.primary} />
              </View>
              <Text style={[styles.howText, { color: colors.mutedForeground }]}>{step.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function CouponCard({
  coupon, colors, isApplied, onCopy, onApply,
}: {
  coupon: Coupon;
  colors: any;
  isApplied: boolean;
  onCopy: () => void;
  onApply: () => void;
}) {
  return (
    <View style={[styles.couponCard, { backgroundColor: coupon.bgColor, borderColor: isApplied ? coupon.color : "#E5E7EB" }]}>
      <View style={styles.couponLeft}>
        <View style={styles.couponTop}>
          <Text style={[styles.couponCode, { color: coupon.color }]}>{coupon.code}</Text>
          <View style={[styles.discountBadge, { backgroundColor: coupon.color }]}>
            <Text style={styles.discountText}>{coupon.discount}</Text>
          </View>
        </View>
        <Text style={[styles.couponTitle, { color: "#111" }]}>{coupon.title}</Text>
        <Text style={[styles.couponDesc, { color: "#6B7280" }]}>{coupon.desc}</Text>
        <View style={styles.couponMeta}>
          <Text style={[styles.minOrder, { color: "#6B7280" }]}>
            Min order: ₹{coupon.minOrder}
          </Text>
          <Text style={[styles.expiry, { color: "#6B7280" }]}>· {coupon.expiry}</Text>
        </View>
      </View>

      <View style={[styles.couponDivider, { backgroundColor: colors.border }]} />

      <View style={styles.couponActions}>
        <Pressable onPress={onCopy} style={[styles.copyBtn, { borderColor: coupon.color }]}>
          <Feather name="copy" size={13} color={coupon.color} />
          <Text style={[styles.copyText, { color: coupon.color }]}>Copy</Text>
        </Pressable>
        <Pressable
          onPress={onApply}
          style={[styles.applyBtn, { backgroundColor: isApplied ? "#E5E7EB" : coupon.color }]}
        >
          {isApplied && <Feather name="check" size={13} color="#6B7280" />}
          <Text style={[styles.applyText, { color: isApplied ? "#6B7280" : "#fff" }]}>
            {isApplied ? "Applied" : "Apply"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  searchCard: { margin: 16, borderRadius: 12, borderWidth: 1, padding: 12 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  applyInlineBtn: { borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7 },
  applyInlineText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  appliedBanner: { flexDirection: "row", alignItems: "center", gap: 8, marginHorizontal: 16, marginBottom: 4, borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  appliedText: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium" },
  groupLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.8, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  couponCard: { marginHorizontal: 16, marginBottom: 12, borderRadius: 14, borderWidth: 1.5, overflow: "hidden" },
  couponLeft: { padding: 14 },
  couponTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  couponCode: { fontSize: 18, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  discountBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  discountText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
  couponTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  couponDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 8 },
  couponMeta: { flexDirection: "row", gap: 4 },
  minOrder: { fontSize: 11, fontFamily: "Inter_500Medium" },
  expiry: { fontSize: 11, fontFamily: "Inter_400Regular" },
  couponDivider: { height: 1 },
  couponActions: { flexDirection: "row", gap: 10, padding: 12 },
  copyBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderWidth: 1.5, borderRadius: 8, paddingVertical: 9 },
  copyText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  applyBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 8, paddingVertical: 9 },
  applyText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  emptyState: { alignItems: "center", padding: 40, gap: 10 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  emptyDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  howCard: { marginHorizontal: 16, marginTop: 8, borderRadius: 12, borderWidth: 1, padding: 16, gap: 12 },
  howTitle: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 4 },
  howStep: { flexDirection: "row", alignItems: "center", gap: 12 },
  howIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  howText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular" },
});
