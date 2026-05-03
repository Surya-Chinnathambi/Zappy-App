import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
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
import { EmptyState } from "@/components/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";
import { useLoyalty } from "@/context/LoyaltyContext";

const VALID_COUPONS: Record<string, { discount: number; label: string }> = {
  ZAPPY20: { discount: 20, label: "20% off applied" },
  FREEDEL: { discount: 19, label: "Free delivery applied" },
  FLAT50: { discount: 50, label: "₹50 off applied" },
};

export default function CartScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, updateQuantity, placeOrder, subtotal, deliveryFee, total, savedForLater, saveForLater, moveToCart, removeSavedItem } = useCart();
  const { user, token, isLoggedIn } = useAuth();
  const { coinsForAmount, awardCoins } = useLoyalty();
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressOverride, setAddressOverride] = useState<string | null>(null);
  const address = addressOverride ?? user?.address ?? "";
  const [addrType, setAddrType] = useState<"Home" | "Work" | "Other">("Home");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrHouse, setAddrHouse] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrLandmark, setAddrLandmark] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPincode, setAddrPincode] = useState("");
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "upi" | "card">("cod");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; label: string } | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const discountAmount = appliedCoupon?.discount ?? 0;
  const finalTotal = Math.max(0, total - discountAmount);

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    const coupon = VALID_COUPONS[code];
    if (coupon) {
      setAppliedCoupon({ code, ...coupon });
      setCouponCode("");
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Alert.alert("Invalid Coupon", "This coupon code is not valid or has expired.");
    }
  };

  const openAddressModal = () => {
    const existing = address;
    const parts = existing.split(",").map((s: string) => s.trim());
    const hasLandmark = parts.length >= 5;
    setAddrName(user?.name ?? "");
    setAddrPhone(user?.phone ?? "");
    setAddrHouse(parts[0] ?? "");
    setAddrStreet(parts[1] ?? "");
    if (hasLandmark) {
      setAddrLandmark(parts[2]?.replace(/^Near\s+/i, "") ?? "");
      setAddrCity(parts[3] ?? "");
      const [st, pin] = (parts[4] ?? "").split(/\s*-\s*/);
      setAddrState(st?.trim() ?? ""); setAddrPincode(pin?.trim() ?? "");
    } else {
      setAddrLandmark("");
      setAddrCity(parts[2] ?? "");
      const [st, pin] = (parts[3] ?? "").split(/\s*-\s*/);
      setAddrState(st?.trim() ?? ""); setAddrPincode(pin?.trim() ?? "");
    }
    setShowAddressModal(true);
  };

  const saveDeliveryAddress = () => {
    if (!addrHouse.trim() || !addrStreet.trim() || !addrCity.trim() || !addrState.trim() || !addrPincode.trim()) {
      Alert.alert("Address Incomplete", "Please fill all required fields (marked with *).");
      return;
    }
    const parts = [addrHouse, addrStreet, addrLandmark ? `Near ${addrLandmark}` : "", addrCity, `${addrState} - ${addrPincode}`].filter(Boolean);
    setAddressOverride(parts.join(", "));
    setShowAddressModal(false);
  };

  const handleCheckout = async () => {
    // Require login
    if (!isLoggedIn) {
      setShowLoginPrompt(true);
      return;
    }
    // Require address
    if (!address.trim()) {
      setShowAddressModal(true);
      Alert.alert("Address Required", "Please enter your delivery address before placing the order.");
      return;
    }
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPlacing(true);
    try {
      await placeOrder(address, token, discountAmount);
      const earned = coinsForAmount(finalTotal);
      if (earned > 0) await awardCoins(earned, `Order reward · ₹${finalTotal} spent`);
      Alert.alert(
        "Order Placed! 🎉",
        earned > 0
          ? `Your order will be delivered in 10-15 minutes.\n🪙 You earned ${earned} Zappy Coins!`
          : "Your order will be delivered in 10-15 minutes.",
        [{ text: "Track Order", onPress: () => router.push("/(tabs)/orders") }]
      );
    } catch {
      Alert.alert("Error", "Failed to place order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Text style={styles.headerTitle}>My Cart</Text>
        </View>
        <EmptyState
          icon="shopping-cart"
          title="Your cart is empty"
          subtitle="Add items to your cart to get started"
          action={{ label: "Browse Products", onPress: () => router.push("/(tabs)/search") }}
        />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={styles.headerTitle}>My Cart</Text>
          <View style={styles.itemCountBadge}>
            <Text style={styles.itemCount}>{items.length} item{items.length !== 1 ? "s" : ""}</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 240 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Login banner if guest */}
            {!isLoggedIn && (
              <Pressable
                onPress={() => router.push("/(tabs)/profile")}
                style={[styles.loginBanner, { backgroundColor: "#FFF7ED", borderColor: "#FED7AA" }]}
              >
                <Feather name="user" size={16} color="#EA580C" />
                <Text style={[styles.loginBannerText, { color: "#C2410C" }]}>
                  Login to save your orders & track deliveries
                </Text>
                <View style={styles.loginBannerBtn}>
                  <Text style={styles.loginBannerBtnText}>Login</Text>
                </View>
              </Pressable>
            )}

            {/* Customer info (if logged in) */}
            {isLoggedIn && user && (
              <View style={[styles.customerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.customerIcon, { backgroundColor: colors.accent }]}>
                  <Feather name="user" size={16} color={colors.primary} />
                </View>
                <View style={styles.customerInfo}>
                  <Text style={[styles.customerName, { color: colors.foreground }]}>{user.name}</Text>
                  <Text style={[styles.customerPhone, { color: colors.mutedForeground }]}>+91 {user.phone}</Text>
                </View>
                <View style={[styles.verifiedBadge, { backgroundColor: "#F0FDF4" }]}>
                  <Feather name="check-circle" size={12} color="#16A34A" />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              </View>
            )}

            {/* Delivery address */}
            <Pressable
              onPress={openAddressModal}

              style={[
                styles.addressCard,
                {
                  backgroundColor: colors.card,
                  borderColor: !address.trim() ? "#EF4444" : colors.border,
                },
              ]}
            >
              <View style={[styles.addressIcon, { backgroundColor: !address.trim() ? "#FEE2E2" : colors.accent }]}>
                <Feather name="map-pin" size={16} color={!address.trim() ? "#EF4444" : colors.primary} />
              </View>
              <View style={styles.addressInfo}>
                <Text style={[styles.addressLabel, { color: colors.mutedForeground }]}>Delivering to</Text>
                <Text
                  style={[styles.addressText, { color: address.trim() ? colors.foreground : "#EF4444" }]}
                  numberOfLines={1}
                >
                  {address.trim() || "Tap to add delivery address *"}
                </Text>
              </View>
              <View style={[styles.changeBtn, { backgroundColor: colors.accent }]}>
                <Text style={[styles.changeBtnText, { color: colors.primary }]}>
                  {address.trim() ? "Change" : "Add"}
                </Text>
              </View>
            </Pressable>

            {/* ETA banner */}
            <View style={[styles.etaBanner, { backgroundColor: colors.primary }]}>
              <View style={styles.etaDot} />
              <Feather name="zap" size={14} color="#FBBF24" />
              <Text style={styles.etaBannerText}>Delivery in 10-15 minutes</Text>
            </View>

            {/* Trust badges */}
            <View style={[styles.trustRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {[
                { icon: "zap", title: "10 Min", sub: "Delivery" },
                { icon: "package", title: "Safe", sub: "Packaging" },
                { icon: "shield", title: "Quality", sub: "Guarantee" },
                { icon: "refresh-cw", title: "Easy", sub: "Returns" },
              ].map((b, i) => (
                <View key={i} style={styles.trustItem}>
                  <View style={[styles.trustIcon, { backgroundColor: colors.primary + "18" }]}>
                    <Feather name={b.icon as any} size={15} color={colors.primary} />
                  </View>
                  <Text style={[styles.trustTitle, { color: colors.foreground }]}>{b.title}</Text>
                  <Text style={[styles.trustSub, { color: colors.mutedForeground }]}>{b.sub}</Text>
                </View>
              ))}
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={[styles.cartItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Image source={{ uri: item.image }} style={styles.itemImage} />
            <View style={styles.itemInfo}>
              <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={[styles.itemUnit, { color: colors.mutedForeground }]}>{item.unit}</Text>
              <Text style={[styles.itemPrice, { color: colors.foreground }]}>
                ₹{item.price} × {item.quantity} = <Text style={{ color: colors.primary }}>₹{item.price * item.quantity}</Text>
              </Text>
            </View>
            <View style={styles.itemActions}>
              <View style={[styles.qtyControl, { borderColor: colors.primary }]}>
                <Pressable
                  onPress={() => {
                    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    updateQuantity(item.id, item.quantity - 1);
                  }}
                  style={styles.qtyBtn}
                >
                  <Feather
                    name={item.quantity === 1 ? "trash-2" : "minus"}
                    size={14}
                    color={item.quantity === 1 ? colors.destructive : colors.primary}
                  />
                </Pressable>
                <Text style={[styles.qtyText, { color: colors.primary }]}>{item.quantity}</Text>
                <Pressable
                  onPress={() => {
                    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    updateQuantity(item.id, item.quantity + 1);
                  }}
                  style={styles.qtyBtn}
                >
                  <Feather name="plus" size={14} color={colors.primary} />
                </Pressable>
              </View>
              <Pressable
                onPress={() => saveForLater(item.id)}
                style={styles.saveForLaterBtn}
              >
                <Feather name="bookmark" size={11} color={colors.mutedForeground} />
                <Text style={[styles.saveForLaterText, { color: colors.mutedForeground }]}>Save for later</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListFooterComponent={
          <>
            {/* Saved for Later */}
            {savedForLater.length > 0 && (
              <View style={[styles.savedCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.savedHeader}>
                  <Feather name="bookmark" size={16} color={colors.primary} />
                  <Text style={[styles.savedTitle, { color: colors.foreground }]}>
                    Saved for Later ({savedForLater.length})
                  </Text>
                </View>
                {savedForLater.map((item) => (
                  <View key={item.id} style={[styles.savedItem, { borderTopColor: colors.border }]}>
                    <Image source={{ uri: item.image }} style={styles.savedImage} />
                    <View style={styles.savedInfo}>
                      <Text style={[styles.savedName, { color: colors.foreground }]} numberOfLines={2}>{item.name}</Text>
                      <Text style={[styles.savedUnit, { color: colors.mutedForeground }]}>{item.unit}</Text>
                      <Text style={[styles.savedPrice, { color: colors.foreground }]}>₹{item.price}</Text>
                    </View>
                    <View style={styles.savedActions}>
                      <Pressable
                        onPress={() => moveToCart(item.id)}
                        style={[styles.moveToCartBtn, { borderColor: colors.primary }]}
                      >
                        <Text style={[styles.moveToCartText, { color: colors.primary }]}>Move to Cart</Text>
                      </Pressable>
                      <Pressable onPress={() => removeSavedItem(item.id)} style={styles.removeSavedBtn}>
                        <Feather name="trash-2" size={14} color={colors.mutedForeground} />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Coupon section */}
            <View style={[styles.couponCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.couponHeader}>
                <Feather name="tag" size={16} color={colors.primary} />
                <Text style={[styles.couponTitle, { color: colors.foreground }]}>Coupons & Offers</Text>
              </View>
              {appliedCoupon ? (
                <View style={[styles.appliedRow, { backgroundColor: "#F0FDF4", borderColor: "#BBF7D0" }]}>
                  <Feather name="check-circle" size={16} color="#16A34A" />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.appliedCode, { color: "#15803D" }]}>{appliedCoupon.code}</Text>
                    <Text style={[styles.appliedLabel, { color: "#16A34A" }]}>{appliedCoupon.label}</Text>
                  </View>
                  <Pressable onPress={() => setAppliedCoupon(null)}>
                    <Feather name="x" size={18} color="#16A34A" />
                  </Pressable>
                </View>
              ) : (
                <View style={styles.couponInputRow}>
                  <TextInput
                    style={[styles.couponInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                    placeholder="Enter coupon code"
                    placeholderTextColor={colors.mutedForeground}
                    value={couponCode}
                    onChangeText={setCouponCode}
                    autoCapitalize="characters"
                  />
                  <Pressable
                    onPress={applyCoupon}
                    style={[styles.applyBtn, { backgroundColor: colors.primary }]}
                  >
                    <Text style={styles.applyBtnText}>Apply</Text>
                  </Pressable>
                </View>
              )}
              <Pressable onPress={() => router.push("/offers")} style={styles.viewOffersBtn}>
                <Feather name="gift" size={13} color={colors.primary} />
                <Text style={[styles.viewOffersText, { color: colors.primary }]}>View all offers</Text>
                <Feather name="chevron-right" size={13} color={colors.primary} />
              </Pressable>
            </View>

            {/* Bill details */}
            <View style={[styles.billCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.billTitle, { color: colors.foreground }]}>Bill Details</Text>
              <View style={styles.billRow}>
                <Text style={[styles.billLabel, { color: colors.mutedForeground }]}>
                  Item Total ({items.length} items)
                </Text>
                <Text style={[styles.billValue, { color: colors.foreground }]}>₹{subtotal}</Text>
              </View>
              <View style={styles.billRow}>
                <Text style={[styles.billLabel, { color: colors.mutedForeground }]}>Delivery Fee</Text>
                <Text style={[styles.billValue, { color: colors.foreground }]}>₹{deliveryFee}</Text>
              </View>
              {(() => {
                const mrpSavings = items.reduce((s, i) => s + Math.max(0, (i.mrp - i.price) * i.quantity), 0);
                return mrpSavings > 0 ? (
                  <View style={styles.billRow}>
                    <Text style={[styles.billLabel, { color: "#16A34A" }]}>Savings on MRP</Text>
                    <Text style={[styles.billValue, { color: "#16A34A" }]}>−₹{mrpSavings}</Text>
                  </View>
                ) : null;
              })()}
              {appliedCoupon && (
                <View style={styles.billRow}>
                  <Text style={[styles.billLabel, { color: "#16A34A" }]}>Discount ({appliedCoupon.code})</Text>
                  <Text style={[styles.billValue, { color: "#16A34A" }]}>−₹{discountAmount}</Text>
                </View>
              )}
              <View style={[styles.billDivider, { backgroundColor: colors.border }]} />
              <View style={styles.billRow}>
                <Text style={[styles.billTotal, { color: colors.foreground }]}>To Pay</Text>
                <Text style={[styles.billTotal, { color: colors.primary }]}>₹{finalTotal}</Text>
              </View>
            </View>

            {/* Payment method */}
            <View style={[styles.couponCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.couponHeader}>
                <Feather name="credit-card" size={16} color={colors.primary} />
                <Text style={[styles.couponTitle, { color: colors.foreground }]}>Payment Method</Text>
              </View>
              {(["cod", "upi", "card"] as const).map((method) => {
                const labels = { cod: "Cash on Delivery", upi: "UPI / QR Pay", card: "Credit / Debit Card" };
                const icons = { cod: "dollar-sign", upi: "smartphone", card: "credit-card" };
                const descs = { cod: "Pay when your order arrives", upi: "Pay via any UPI app", card: "Visa, Mastercard, RuPay" };
                const active = paymentMethod === method;
                return (
                  <Pressable
                    key={method}
                    onPress={() => setPaymentMethod(method)}
                    style={[styles.paymentOption, { borderColor: active ? colors.primary : colors.border, backgroundColor: active ? colors.primary + "08" : "transparent" }]}
                  >
                    <View style={[styles.paymentIcon, { backgroundColor: active ? colors.primary : colors.muted }]}>
                      <Feather name={icons[method] as any} size={15} color={active ? "#fff" : colors.mutedForeground} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.paymentLabel, { color: active ? colors.primary : colors.foreground }]}>{labels[method]}</Text>
                      <Text style={[styles.paymentDesc, { color: colors.mutedForeground }]}>{descs[method]}</Text>
                    </View>
                    <View style={[styles.radioOuter, { borderColor: active ? colors.primary : colors.border }]}>
                      {active && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        }
      />

      {/* Coins earned preview */}
      {coinsForAmount(finalTotal) > 0 && (
        <View style={[styles.coinsPreview, { backgroundColor: "#FEFCE8", borderTopColor: "#FEF08A" }]}>
          <Text style={{ fontSize: 14 }}>🪙</Text>
          <Text style={styles.coinsPreviewText}>
            You'll earn <Text style={styles.coinsPreviewBold}>{coinsForAmount(finalTotal)} Zappy Coins</Text> on this order
          </Text>
        </View>
      )}

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: bottomPad + 12 }]}>
        <View style={styles.footerTotal}>
          <Text style={[styles.footerLabel, { color: colors.mutedForeground }]}>To Pay</Text>
          <Text style={[styles.footerAmount, { color: colors.foreground }]}>₹{finalTotal}</Text>
          {appliedCoupon && (
            <Text style={[styles.footerSaved, { color: "#16A34A" }]}>Saved ₹{discountAmount}</Text>
          )}
        </View>
        <Pressable
          onPress={handleCheckout}
          disabled={placing}
          style={[styles.checkoutBtn, { backgroundColor: placing ? colors.mutedForeground : colors.primary }]}
        >
          <Feather name="zap" size={16} color="#fff" />
          <Text style={styles.checkoutText}>{placing ? "Placing..." : "Place Order"}</Text>
        </Pressable>
      </View>

      {/* Address Modal — Flipkart style */}
      <Modal visible={showAddressModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.addrSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />
            <View style={styles.addrHeader}>
              <View>
                <Text style={[styles.addrTitle, { color: colors.foreground }]}>Delivery Address</Text>
                <Text style={[styles.addrSub, { color: colors.mutedForeground }]}>Where should we deliver?</Text>
              </View>
              <Pressable onPress={() => setShowAddressModal(false)} style={[styles.addrCloseBtn, { backgroundColor: colors.muted }]}>
                <Feather name="x" size={18} color={colors.foreground} />
              </Pressable>
            </View>
            <ScrollView style={styles.addrScroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {/* Address type */}
              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>Address Type</Text>
              <View style={styles.addrTypeRow}>
                {(["Home", "Work", "Other"] as const).map((type) => (
                  <Pressable key={type} onPress={() => setAddrType(type)}
                    style={[styles.addrTypeChip, { borderColor: addrType === type ? colors.primary : colors.border, backgroundColor: addrType === type ? colors.primary + "15" : colors.muted }]}>
                    <Feather name={type === "Home" ? "home" : type === "Work" ? "briefcase" : "map-pin"} size={13} color={addrType === type ? colors.primary : colors.mutedForeground} />
                    <Text style={[styles.addrTypeLabel, { color: addrType === type ? colors.primary : colors.foreground, fontFamily: addrType === type ? "Inter_700Bold" : "Inter_500Medium" }]}>{type}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>Full Name <Text style={{ color: "#EF4444" }}>*</Text></Text>
              <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrName} onChangeText={setAddrName} placeholder="e.g. Arun Kumar" placeholderTextColor={colors.mutedForeground} returnKeyType="next" />

              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>Phone Number <Text style={{ color: "#EF4444" }}>*</Text></Text>
              <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrPhone} onChangeText={setAddrPhone} placeholder="10-digit mobile number" placeholderTextColor={colors.mutedForeground} keyboardType="phone-pad" maxLength={10} returnKeyType="next" />

              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>House / Flat / Block No. <Text style={{ color: "#EF4444" }}>*</Text></Text>
              <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrHouse} onChangeText={setAddrHouse} placeholder="e.g. Flat 4B, Block A" placeholderTextColor={colors.mutedForeground} returnKeyType="next" />

              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>Apartment / Road / Area <Text style={{ color: "#EF4444" }}>*</Text></Text>
              <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrStreet} onChangeText={setAddrStreet} placeholder="e.g. Green Valley Apartments, MG Road" placeholderTextColor={colors.mutedForeground} returnKeyType="next" />

              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>Landmark <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>(optional)</Text></Text>
              <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrLandmark} onChangeText={setAddrLandmark} placeholder="e.g. Near HDFC Bank" placeholderTextColor={colors.mutedForeground} returnKeyType="next" />

              <View style={styles.addrRowFields}>
                <View style={{ flex: 3 }}>
                  <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>City <Text style={{ color: "#EF4444" }}>*</Text></Text>
                  <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrCity} onChangeText={setAddrCity} placeholder="Bangalore" placeholderTextColor={colors.mutedForeground} returnKeyType="next" />
                </View>
                <View style={{ width: 10 }} />
                <View style={{ flex: 2 }}>
                  <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>Pincode <Text style={{ color: "#EF4444" }}>*</Text></Text>
                  <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrPincode} onChangeText={setAddrPincode} placeholder="560001" placeholderTextColor={colors.mutedForeground} keyboardType="numeric" maxLength={6} returnKeyType="next" />
                </View>
              </View>

              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>State <Text style={{ color: "#EF4444" }}>*</Text></Text>
              <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrState} onChangeText={setAddrState} placeholder="Karnataka" placeholderTextColor={colors.mutedForeground} returnKeyType="done" />

              <Pressable onPress={saveDeliveryAddress} style={[styles.saveBtn, { backgroundColor: colors.primary, marginTop: 16, flexDirection: "row", gap: 8 }]}>
                <Feather name="map-pin" size={16} color="#fff" />
                <Text style={styles.saveBtnText}>Save {addrType} Address</Text>
              </Pressable>
              <Pressable onPress={() => setShowAddressModal(false)} style={styles.cancelBtn}>
                <Text style={[styles.cancelBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
              </Pressable>
              <View style={{ height: 28 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Login Prompt Modal */}
      <Modal visible={showLoginPrompt} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.promptSheet, { backgroundColor: colors.card }]}>
            <View style={[styles.promptIcon, { backgroundColor: colors.accent }]}>
              <Feather name="user" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.promptTitle, { color: colors.foreground }]}>Login Required</Text>
            <Text style={[styles.promptDesc, { color: colors.mutedForeground }]}>
              Please login to place an order and track your deliveries.
            </Text>
            <Pressable
              onPress={() => {
                setShowLoginPrompt(false);
                router.push("/(tabs)/profile");
              }}
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.saveBtnText}>Login / Sign Up</Text>
            </Pressable>
            <Pressable onPress={() => setShowLoginPrompt(false)} style={styles.cancelBtn}>
              <Text style={[styles.cancelBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  itemCountBadge: { backgroundColor: "rgba(255,255,255,0.22)", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  itemCount: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#fff" },
  loginBanner: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 10 },
  loginBannerText: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium" },
  loginBannerBtn: { backgroundColor: "#EA580C", borderRadius: 6, paddingHorizontal: 12, paddingVertical: 5 },
  loginBannerBtnText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  customerCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 10, gap: 12 },
  customerIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  customerInfo: { flex: 1 },
  customerName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  customerPhone: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  verifiedBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  verifiedText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#16A34A" },
  addressCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 10, gap: 10 },
  addressIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  addressInfo: { flex: 1 },
  addressLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  addressText: { fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 2 },
  changeBtn: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  changeBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  etaBanner: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12 },
  etaDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: "#FBBF24" },
  etaBannerText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold", flex: 1 },
  cartItem: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 10, gap: 12 },
  itemImage: { width: 70, height: 70, borderRadius: 8, backgroundColor: "#f5f5f5" },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontFamily: "Inter_500Medium", lineHeight: 20 },
  itemUnit: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  itemPrice: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  itemActions: { alignItems: "center" },
  qtyControl: { flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderRadius: 8 },
  qtyBtn: { paddingHorizontal: 10, paddingVertical: 8 },
  qtyText: { fontSize: 14, fontFamily: "Inter_700Bold", minWidth: 20, textAlign: "center" },
  couponCard: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 10 },
  couponHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  couponTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  couponInputRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  couponInput: { flex: 1, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, fontFamily: "Inter_500Medium" },
  applyBtn: { borderRadius: 10, paddingHorizontal: 16, justifyContent: "center", alignItems: "center" },
  applyBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  appliedRow: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 10, borderWidth: 1, padding: 12, marginBottom: 10 },
  appliedCode: { fontSize: 14, fontFamily: "Inter_700Bold" },
  appliedLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  viewOffersBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  viewOffersText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  billCard: { borderRadius: 12, borderWidth: 1, padding: 16, marginBottom: 10, gap: 10 },
  billTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  billRow: { flexDirection: "row", justifyContent: "space-between" },
  billLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  billValue: { fontSize: 14, fontFamily: "Inter_500Medium" },
  billDivider: { height: 1 },
  billTotal: { fontSize: 15, fontFamily: "Inter_700Bold" },
  paymentOption: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 10, borderWidth: 1.5, padding: 12, marginBottom: 8 },
  paymentIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  paymentLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  paymentDesc: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  radioOuter: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  paymentNote: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, borderWidth: 1, padding: 12 },
  paymentNoteText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1, gap: 16 },
  footerTotal: {},
  footerLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  footerAmount: { fontSize: 18, fontFamily: "Inter_700Bold" },
  footerSaved: { fontSize: 11, fontFamily: "Inter_500Medium" },
  coinsPreview: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 8, borderTopWidth: 1 },
  coinsPreviewText: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#92400E", flex: 1 },
  coinsPreviewBold: { fontFamily: "Inter_700Bold", color: "#92400E" },
  checkoutBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 12, paddingVertical: 14, gap: 8 },
  checkoutText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#ccc", alignSelf: "center", marginBottom: 0 },
  addrSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "93%", overflow: "hidden" },
  addrHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  addrTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  addrSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  addrCloseBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  addrScroll: { paddingHorizontal: 20 },
  addrFieldLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 0.3, marginTop: 14, marginBottom: 6 },
  addrField: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontFamily: "Inter_400Regular" },
  addrRowFields: { flexDirection: "row", alignItems: "flex-start" },
  addrTypeRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  addrTypeChip: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 8 },
  addrTypeLabel: { fontSize: 13 },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 10, paddingVertical: 14, marginBottom: 8 },
  saveBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cancelBtn: { alignItems: "center", padding: 10 },
  cancelBtnText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  trustRow: { flexDirection: "row", borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 10, justifyContent: "space-around" },
  trustItem: { alignItems: "center", gap: 4, flex: 1 },
  trustIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  trustTitle: { fontSize: 11, fontFamily: "Inter_700Bold", textAlign: "center" },
  trustSub: { fontSize: 10, fontFamily: "Inter_400Regular", textAlign: "center" },
  saveForLaterBtn: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8, paddingVertical: 2 },
  saveForLaterText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  savedCard: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 10 },
  savedHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  savedTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  savedItem: { flexDirection: "row", alignItems: "center", paddingTop: 12, marginTop: 10, borderTopWidth: 1, gap: 10 },
  savedImage: { width: 56, height: 56, borderRadius: 8, backgroundColor: "#f5f5f5" },
  savedInfo: { flex: 1 },
  savedName: { fontSize: 13, fontFamily: "Inter_500Medium", lineHeight: 18 },
  savedUnit: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  savedPrice: { fontSize: 14, fontFamily: "Inter_700Bold", marginTop: 4 },
  savedActions: { alignItems: "center", gap: 8 },
  moveToCartBtn: { borderWidth: 1.5, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  moveToCartText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  removeSavedBtn: { padding: 4 },
  promptSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 36, alignItems: "center" },
  promptIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  promptTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 8 },
  promptDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22, marginBottom: 20 },
});
