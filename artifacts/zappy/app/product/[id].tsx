import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCart } from "@/context/CartContext";
import { getProductById } from "@/data/products";
import { useColors } from "@/hooks/useColors";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, addToCart, updateQuantity } = useCart();
  const product = getProductById(id ?? "");
  const cartItem = items.find((i) => i.id === id);
  const quantity = cartItem?.quantity ?? 0;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!product) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.foreground }]}>Product not found</Text>
      </View>
    );
  }

  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);

  const handleAdd = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addToCart(product);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={{ backgroundColor: colors.card }}>
          <Image source={{ uri: product.image }} style={styles.hero} />
          <Pressable
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: "rgba(255,255,255,0.9)", top: (Platform.OS === "web" ? 67 : insets.top) + 12 }]}
          >
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
        </View>

        <View style={[styles.content, { backgroundColor: colors.card }]}>
          <View style={styles.tagRow}>
            {product.tag && (
              <View style={[styles.tag, { backgroundColor: colors.primary }]}>
                <Text style={styles.tagText}>{product.tag.toUpperCase()}</Text>
              </View>
            )}
            {discount > 0 && (
              <View style={[styles.tag, { backgroundColor: colors.tagBg }]}>
                <Text style={[styles.tagText, { color: colors.tagText }]}>{discount}% OFF</Text>
              </View>
            )}
          </View>

          <Text style={[styles.name, { color: colors.foreground }]}>{product.name}</Text>
          <Text style={[styles.unit, { color: colors.mutedForeground }]}>{product.unit}</Text>

          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.foreground }]}>₹{product.price}</Text>
            {product.mrp > product.price && (
              <Text style={[styles.mrp, { color: colors.mutedForeground }]}>₹{product.mrp}</Text>
            )}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={[styles.deliveryBadge, { backgroundColor: colors.accent }]}>
            <Feather name="zap" size={14} color={colors.primary} />
            <Text style={[styles.deliveryText, { color: colors.primary }]}>
              Delivery in 10-15 minutes
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Text style={[styles.descTitle, { color: colors.foreground }]}>About this product</Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            {product.description}
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: bottomPad + 12,
          },
        ]}
      >
        <View style={styles.footerPriceCol}>
          <Text style={[styles.footerPriceLabel, { color: colors.mutedForeground }]}>Price</Text>
          <Text style={[styles.footerPrice, { color: colors.foreground }]}>₹{product.price}</Text>
        </View>

        {quantity === 0 ? (
          <Pressable
            onPress={handleAdd}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="plus" size={18} color="#fff" />
            <Text style={styles.addBtnText}>Add to Cart</Text>
          </Pressable>
        ) : (
          <View style={[styles.qtyControl, { borderColor: colors.primary }]}>
            <Pressable
              onPress={() => {
                if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                updateQuantity(product.id, quantity - 1);
              }}
              style={styles.qtyBtn}
            >
              <Feather name={quantity === 1 ? "trash-2" : "minus"} size={18}
                color={quantity === 1 ? colors.destructive : colors.primary} />
            </Pressable>
            <Text style={[styles.qtyNum, { color: colors.primary }]}>{quantity}</Text>
            <Pressable
              onPress={() => {
                if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                updateQuantity(product.id, quantity + 1);
              }}
              style={styles.qtyBtn}
            >
              <Feather name="plus" size={18} color={colors.primary} />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  notFound: { textAlign: "center", marginTop: 40, fontSize: 16, fontFamily: "Inter_400Regular" },
  hero: { width: "100%", height: 280, resizeMode: "cover" },
  backBtn: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 20,
    marginTop: 4,
  },
  tagRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  tag: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#fff" },
  name: { fontSize: 22, fontFamily: "Inter_700Bold", lineHeight: 30 },
  unit: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 4 },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 10, marginTop: 12 },
  price: { fontSize: 26, fontFamily: "Inter_700Bold" },
  mrp: { fontSize: 16, fontFamily: "Inter_400Regular", textDecorationLine: "line-through" },
  divider: { height: 1, marginVertical: 16 },
  deliveryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  deliveryText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  descTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 8 },
  description: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    gap: 16,
  },
  footerPriceCol: {},
  footerPriceLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  footerPrice: { fontSize: 22, fontFamily: "Inter_700Bold" },
  addBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
  },
  addBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  qtyControl: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  qtyBtn: { paddingHorizontal: 12 },
  qtyNum: { fontSize: 20, fontFamily: "Inter_700Bold" },
});
