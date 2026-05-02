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

export default function CartScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, updateQuantity, removeFromCart, placeOrder, subtotal, deliveryFee, total } = useCart();
  const { user } = useAuth();
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [address, setAddress] = useState(user?.address ?? "123, MG Road, Bangalore - 560001");
  const [tempAddress, setTempAddress] = useState(address);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleCheckout = () => {
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    placeOrder(address);
    Alert.alert(
      "Order Placed!",
      "Your order will be delivered in 10-15 minutes.",
      [{ text: "Track Order", onPress: () => router.push("/(tabs)/orders") }]
    );
  };

  if (items.length === 0) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>My Cart</Text>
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
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>My Cart</Text>
        <Text style={[styles.itemCount, { color: colors.mutedForeground }]}>
          {items.length} item{items.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 200 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Pressable
            onPress={() => { setTempAddress(address); setShowAddressModal(true); }}
            style={[styles.addressCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={[styles.addressIcon, { backgroundColor: colors.accent }]}>
              <Feather name="map-pin" size={16} color={colors.primary} />
            </View>
            <View style={styles.addressInfo}>
              <Text style={[styles.addressLabel, { color: colors.mutedForeground }]}>Delivering to</Text>
              <Text style={[styles.addressText, { color: colors.foreground }]} numberOfLines={1}>
                {address}
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </Pressable>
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
                ₹{item.price} × {item.quantity} = ₹{item.price * item.quantity}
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
            </View>
          </View>
        )}
        ListFooterComponent={
          <View style={[styles.billCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.billTitle, { color: colors.foreground }]}>Bill Details</Text>
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: colors.mutedForeground }]}>Subtotal</Text>
              <Text style={[styles.billValue, { color: colors.foreground }]}>₹{subtotal}</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: colors.mutedForeground }]}>Delivery Fee</Text>
              <Text style={[styles.billValue, { color: colors.foreground }]}>₹{deliveryFee}</Text>
            </View>
            <View style={[styles.billDivider, { backgroundColor: colors.border }]} />
            <View style={styles.billRow}>
              <Text style={[styles.billTotal, { color: colors.foreground }]}>Total</Text>
              <Text style={[styles.billTotal, { color: colors.foreground }]}>₹{total}</Text>
            </View>
          </View>
        }
      />

      <View
        style={[
          styles.footer,
          { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: bottomPad + 12 },
        ]}
      >
        <View style={styles.footerTotal}>
          <Text style={[styles.footerLabel, { color: colors.mutedForeground }]}>Total</Text>
          <Text style={[styles.footerAmount, { color: colors.foreground }]}>₹{total}</Text>
        </View>
        <Pressable
          onPress={handleCheckout}
          style={[styles.checkoutBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="zap" size={16} color="#fff" />
          <Text style={styles.checkoutText}>Place Order</Text>
        </Pressable>
      </View>

      <Modal visible={showAddressModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Delivery Address</Text>
            <TextInput
              style={[styles.addressInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={tempAddress}
              onChangeText={setTempAddress}
              multiline
              numberOfLines={3}
              placeholder="Enter your delivery address"
              placeholderTextColor={colors.mutedForeground}
            />
            <Pressable
              onPress={() => { setAddress(tempAddress); setShowAddressModal(false); }}
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.saveBtnText}>Save Address</Text>
            </Pressable>
            <Pressable onPress={() => setShowAddressModal(false)} style={styles.cancelBtn}>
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
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 2,
  },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  itemCount: { fontSize: 13, fontFamily: "Inter_400Regular" },
  addressCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
    gap: 12,
  },
  addressIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  addressInfo: { flex: 1 },
  addressLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  addressText: { fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 2 },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
    gap: 12,
  },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontFamily: "Inter_500Medium", lineHeight: 20 },
  itemUnit: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  itemPrice: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  itemActions: { alignItems: "center" },
  qtyControl: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 8,
  },
  qtyBtn: { paddingHorizontal: 10, paddingVertical: 8 },
  qtyText: { fontSize: 14, fontFamily: "Inter_700Bold", minWidth: 20, textAlign: "center" },
  billCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginTop: 8,
    gap: 10,
  },
  billTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  billRow: { flexDirection: "row", justifyContent: "space-between" },
  billLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  billValue: { fontSize: 14, fontFamily: "Inter_500Medium" },
  billDivider: { height: 1 },
  billTotal: { fontSize: 15, fontFamily: "Inter_700Bold" },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 16,
  },
  footerTotal: {},
  footerLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  footerAmount: { fontSize: 18, fontFamily: "Inter_700Bold" },
  checkoutBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
  },
  checkoutText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 36,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ccc",
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 16 },
  addressInput: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: 16,
  },
  saveBtn: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 8,
  },
  saveBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cancelBtn: { alignItems: "center", padding: 10 },
  cancelBtnText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
