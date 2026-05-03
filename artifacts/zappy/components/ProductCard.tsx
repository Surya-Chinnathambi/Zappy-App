import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useCart } from "@/context/CartContext";
import { AppProduct } from "@/context/DataContext";
import { useWishlist } from "@/context/WishlistContext";
import { useColors } from "@/hooks/useColors";

interface ProductCardProps {
  product: AppProduct;
  onPress?: () => void;
  horizontal?: boolean;
}

function getCardRating(productId: string) {
  const c0 = productId.charCodeAt(0) || 65;
  const c1 = productId.charCodeAt(productId.length - 1) || 50;
  const rating = 3.8 + ((c0 % 12) * 0.1);
  const count = 120 + c1 * 13;
  return { rating: Math.min(4.9, Math.round(rating * 10) / 10), count };
}

export function ProductCard({ product, onPress, horizontal }: ProductCardProps) {
  const colors = useColors();
  const { items, addToCart, updateQuantity } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const cartItem = items.find((i) => i.id === product.id);
  const quantity = cartItem?.quantity ?? 0;
  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;
  const wishlisted = isWishlisted(product.id);
  const outOfStock = !product.inStock;
  const { rating } = getCardRating(product.id);

  const handleAdd = () => {
    if (outOfStock) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addToCart(product);
  };

  const handleIncrease = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateQuantity(product.id, quantity + 1);
  };

  const handleDecrease = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateQuantity(product.id, quantity - 1);
  };

  const handleWishlist = (e: any) => {
    e?.stopPropagation?.();
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggle(product);
  };

  if (horizontal) {
    return (
      <Pressable
        onPress={onPress}
        style={[styles.hCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: outOfStock ? 0.6 : 1 }]}
      >
        <View style={styles.hImageWrap}>
          <Image source={{ uri: product.image }} style={styles.hImage} />
          {discount > 0 && !outOfStock && (
            <View style={[styles.hDiscBadge, { backgroundColor: colors.tagBg }]}>
              <Text style={[styles.hDiscText, { color: colors.tagText }]}>{discount}%{"\n"}OFF</Text>
            </View>
          )}
        </View>
        <View style={styles.hInfo}>
          <Text style={[styles.hName, { color: colors.foreground }]} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={[styles.unit, { color: colors.mutedForeground }]}>{product.unit}</Text>
          {/* Rating pill */}
          <View style={styles.ratingPill}>
            <Text style={styles.ratingText}>{rating.toFixed(1)} ★</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.foreground }]}>₹{product.price}</Text>
            {product.mrp > product.price && (
              <Text style={[styles.mrp, { color: colors.mutedForeground }]}>₹{product.mrp}</Text>
            )}
          </View>
        </View>
        <View style={styles.hAction}>
          {outOfStock ? (
            <View style={[styles.oosBadgeH, { backgroundColor: "#F3F4F6", borderColor: "#D1D5DB" }]}>
              <Text style={styles.oosText}>Out of{"\n"}Stock</Text>
            </View>
          ) : quantity === 0 ? (
            <Pressable
              onPress={handleAdd}
              style={[styles.addBtn, { borderColor: colors.primary }]}
            >
              <Text style={[styles.addBtnText, { color: colors.primary }]}>ADD</Text>
            </Pressable>
          ) : (
            <View style={[styles.qtyControl, { borderColor: colors.primary }]}>
              <Pressable onPress={handleDecrease} style={styles.qtyBtn}>
                <Feather name="minus" size={14} color={colors.primary} />
              </Pressable>
              <Text style={[styles.qtyText, { color: colors.primary }]}>{quantity}</Text>
              <Pressable onPress={handleIncrease} style={styles.qtyBtn}>
                <Feather name="plus" size={14} color={colors.primary} />
              </Pressable>
            </View>
          )}
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, opacity: outOfStock ? 0.65 : 1 }]}
    >
      {outOfStock && (
        <View style={styles.oosOverlay}>
          <View style={styles.oosBadge}>
            <Text style={styles.oosBadgeText}>Out of Stock</Text>
          </View>
        </View>
      )}
      {!outOfStock && discount > 0 && (
        <View style={[styles.discountBadge, { backgroundColor: colors.tagBg }]}>
          <Text style={[styles.discountText, { color: colors.tagText }]}>{discount}% OFF</Text>
        </View>
      )}
      {!outOfStock && product.tag && (
        <View style={[styles.tagBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.tagBadgeText}>{product.tag.toUpperCase()}</Text>
        </View>
      )}
      {/* Wishlist heart */}
      <Pressable onPress={handleWishlist} style={styles.heartBtn} hitSlop={8}>
        <Feather
          name="heart"
          size={14}
          color={wishlisted ? "#EF4444" : colors.mutedForeground}
        />
      </Pressable>
      <Image source={{ uri: product.image }} style={styles.image} />
      <View style={styles.info}>
        {/* Rating pill */}
        <View style={styles.ratingPill}>
          <Text style={styles.ratingText}>{rating.toFixed(1)} ★</Text>
        </View>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={[styles.unit, { color: colors.mutedForeground }]}>{product.unit}</Text>
        <View style={styles.bottomRow}>
          <View>
            <Text style={[styles.price, { color: colors.foreground }]}>₹{product.price}</Text>
            {product.mrp > product.price && (
              <Text style={[styles.mrp, { color: colors.mutedForeground }]}>₹{product.mrp}</Text>
            )}
          </View>
          {outOfStock ? (
            <View style={[styles.oosBtn, { backgroundColor: "#F3F4F6", borderColor: "#D1D5DB" }]}>
              <Text style={styles.oosBtnText}>Notify</Text>
            </View>
          ) : quantity === 0 ? (
            <Pressable
              onPress={handleAdd}
              style={[styles.addBtn, { borderColor: colors.primary }]}
            >
              <Text style={[styles.addBtnText, { color: colors.primary }]}>ADD</Text>
            </Pressable>
          ) : (
            <View style={[styles.qtyControl, { borderColor: colors.primary }]}>
              <Pressable onPress={handleDecrease} style={styles.qtyBtn}>
                <Feather name="minus" size={12} color={colors.primary} />
              </Pressable>
              <Text style={[styles.qtyText, { color: colors.primary }]}>{quantity}</Text>
              <Pressable onPress={handleIncrease} style={styles.qtyBtn}>
                <Feather name="plus" size={12} color={colors.primary} />
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 160,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    marginRight: 12,
    position: "relative",
    overflow: "hidden",
  },
  discountBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
    zIndex: 1,
  },
  discountText: { fontSize: 9, fontFamily: "Inter_600SemiBold" },
  tagBadge: {
    position: "absolute",
    top: 8,
    right: 32,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
    zIndex: 1,
  },
  tagBadgeText: { fontSize: 8, color: "#fff", fontFamily: "Inter_600SemiBold" },
  heartBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    zIndex: 2,
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  image: { width: "100%", height: 110, borderRadius: 8, backgroundColor: "#f5f5f5" },
  info: { marginTop: 6 },
  ratingPill: {
    backgroundColor: "#16A34A",
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  ratingText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold" },
  name: { fontSize: 13, fontFamily: "Inter_500Medium", lineHeight: 18, minHeight: 36 },
  unit: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  bottomRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 8 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  price: { fontSize: 14, fontFamily: "Inter_700Bold" },
  mrp: { fontSize: 11, fontFamily: "Inter_400Regular", textDecorationLine: "line-through" },
  addBtn: { borderWidth: 1.5, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 5 },
  addBtnText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  qtyControl: { flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderRadius: 6, overflow: "hidden" },
  qtyBtn: { paddingHorizontal: 8, paddingVertical: 5 },
  qtyText: { fontSize: 13, fontFamily: "Inter_700Bold", paddingHorizontal: 4 },
  hCard: { flexDirection: "row", borderRadius: 10, borderWidth: 1, padding: 12, marginBottom: 10, alignItems: "center" },
  hImageWrap: { position: "relative" },
  hImage: { width: 70, height: 70, borderRadius: 8, backgroundColor: "#f5f5f5" },
  hDiscBadge: { position: "absolute", bottom: 0, left: 0, borderRadius: 4, paddingHorizontal: 4, paddingVertical: 2 },
  hDiscText: { fontSize: 8, fontFamily: "Inter_700Bold", textAlign: "center" },
  hInfo: { flex: 1, paddingHorizontal: 12 },
  hName: { fontSize: 14, fontFamily: "Inter_500Medium", lineHeight: 20 },
  hAction: { alignItems: "center" },
  oosOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 2, alignItems: "center", justifyContent: "flex-start", paddingTop: 8 },
  oosBadge: { backgroundColor: "rgba(0,0,0,0.65)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  oosBadgeText: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold" },
  oosBadgeH: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 6, paddingVertical: 5, alignItems: "center" },
  oosText: { fontSize: 9, fontFamily: "Inter_600SemiBold", color: "#6B7280", textAlign: "center" },
  oosBtn: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 5 },
  oosBtnText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#6B7280" },
});
