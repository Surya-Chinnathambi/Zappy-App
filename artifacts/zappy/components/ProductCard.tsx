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
  return { rating: Math.min(4.9, Math.round(rating * 10) / 10) };
}

const CARD_SHADOW = Platform.OS === "web"
  ? { boxShadow: "0 2px 12px rgba(0,0,0,0.09)" } as any
  : {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 3,
    };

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
        style={[styles.hCard, CARD_SHADOW, { backgroundColor: colors.card, opacity: outOfStock ? 0.65 : 1 }]}
      >
        <View style={styles.hImageWrap}>
          <Image source={{ uri: product.image }} style={styles.hImage} resizeMode="cover" />
          {discount > 0 && !outOfStock && (
            <View style={styles.hDiscBadge}>
              <Text style={styles.hDiscText}>{discount}%{"\n"}OFF</Text>
            </View>
          )}
        </View>
        <View style={styles.hInfo}>
          <View style={styles.ratingPill}>
            <Text style={styles.ratingText}>{rating.toFixed(1)} ★</Text>
          </View>
          <Text style={[styles.hName, { color: colors.foreground }]} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={[styles.hUnit, { color: colors.mutedForeground }]}>{product.unit}</Text>
          <View style={styles.hPriceRow}>
            <Text style={[styles.hPrice, { color: colors.foreground }]}>₹{product.price}</Text>
            {product.mrp > product.price && (
              <Text style={[styles.hMrp, { color: colors.mutedForeground }]}>₹{product.mrp}</Text>
            )}
          </View>
        </View>
        <View style={styles.hAction}>
          {outOfStock ? (
            <View style={[styles.oosBtn, { backgroundColor: "#FEE2E2", borderColor: "#FECACA" }]}>
              <Text style={styles.oosBtnText}>Notify</Text>
            </View>
          ) : quantity === 0 ? (
            <Pressable onPress={handleAdd} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
              <Text style={styles.addBtnText}>ADD</Text>
            </Pressable>
          ) : (
            <View style={[styles.qtyControl, { borderColor: colors.primary }]}>
              <Pressable onPress={handleDecrease} style={styles.qtyBtn}>
                <Feather name="minus" size={13} color={colors.primary} />
              </Pressable>
              <Text style={[styles.qtyText, { color: colors.primary }]}>{quantity}</Text>
              <Pressable onPress={handleIncrease} style={styles.qtyBtn}>
                <Feather name="plus" size={13} color={colors.primary} />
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
      style={[styles.card, CARD_SHADOW, { backgroundColor: colors.card, opacity: outOfStock ? 0.65 : 1 }]}
    >
      {/* Image area */}
      <View style={styles.imageWrap}>
        <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
        {outOfStock && (
          <View style={styles.oosOverlay}>
            <Text style={styles.oosOverlayText}>Out of Stock</Text>
          </View>
        )}
        {!outOfStock && discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discount}% OFF</Text>
          </View>
        )}
        {!outOfStock && product.tag === "bestseller" && (
          <View style={styles.tagBadge}>
            <Text style={styles.tagBadgeText}>★ BEST</Text>
          </View>
        )}
        {/* Wishlist heart */}
        <Pressable onPress={handleWishlist} style={styles.heartBtn} hitSlop={10}>
          <Feather
            name={wishlisted ? "heart" : "heart"}
            size={14}
            color={wishlisted ? "#EF4444" : "#fff"}
          />
        </Pressable>
      </View>

      {/* Info area */}
      <View style={styles.info}>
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
            <View style={[styles.oosBtn, { backgroundColor: "#FEE2E2", borderColor: "#FECACA" }]}>
              <Text style={styles.oosBtnText}>Notify</Text>
            </View>
          ) : quantity === 0 ? (
            <Pressable onPress={handleAdd} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
              <Text style={styles.addBtnText}>ADD</Text>
            </Pressable>
          ) : (
            <View style={[styles.qtyControl, { borderColor: colors.primary }]}>
              <Pressable onPress={handleDecrease} style={styles.qtyBtn}>
                <Feather name="minus" size={11} color={colors.primary} />
              </Pressable>
              <Text style={[styles.qtyText, { color: colors.primary }]}>{quantity}</Text>
              <Pressable onPress={handleIncrease} style={styles.qtyBtn}>
                <Feather name="plus" size={11} color={colors.primary} />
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
    width: 162,
    borderRadius: 14,
    marginRight: 12,
    overflow: "hidden",
  },
  imageWrap: {
    width: "100%",
    height: 128,
    position: "relative",
    backgroundColor: "#F8F8F8",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  oosOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  oosOverlayText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  discountBadge: {
    position: "absolute",
    top: 0,
    left: 0,
    backgroundColor: "#E02020",
    borderBottomRightRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  discountText: { fontSize: 9, color: "#fff", fontFamily: "Inter_700Bold" },
  tagBadge: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#0C831F",
    paddingVertical: 3,
    alignItems: "center",
  },
  tagBadgeText: { fontSize: 9, color: "#fff", fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  heartBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(0,0,0,0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  info: { paddingHorizontal: 10, paddingBottom: 10, paddingTop: 8 },
  ratingPill: {
    backgroundColor: "#16A34A",
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
    alignSelf: "flex-start",
    marginBottom: 5,
  },
  ratingText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold" },
  name: { fontSize: 13, fontFamily: "Inter_600SemiBold", lineHeight: 18, minHeight: 36 },
  unit: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  bottomRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  price: { fontSize: 15, fontFamily: "Inter_700Bold" },
  mrp: { fontSize: 11, fontFamily: "Inter_400Regular", textDecorationLine: "line-through", marginTop: 1 },
  addBtn: { borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7 },
  addBtnText: { fontSize: 12, fontFamily: "Inter_700Bold", color: "#fff" },
  qtyControl: { flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderRadius: 8, overflow: "hidden" },
  qtyBtn: { paddingHorizontal: 8, paddingVertical: 6 },
  qtyText: { fontSize: 13, fontFamily: "Inter_700Bold", paddingHorizontal: 4 },
  oosBtn: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6 },
  oosBtnText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#EF4444" },

  hCard: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    alignItems: "center",
    gap: 12,
  },
  hImageWrap: { position: "relative", borderRadius: 10, overflow: "hidden" },
  hImage: { width: 72, height: 72, backgroundColor: "#F8F8F8" },
  hDiscBadge: {
    position: "absolute",
    bottom: 0,
    left: 0,
    backgroundColor: "#E02020",
    borderTopRightRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  hDiscText: { fontSize: 8, color: "#fff", fontFamily: "Inter_700Bold", textAlign: "center" },
  hInfo: { flex: 1 },
  hName: { fontSize: 14, fontFamily: "Inter_600SemiBold", lineHeight: 20, marginBottom: 2 },
  hUnit: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 4 },
  hPriceRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  hPrice: { fontSize: 15, fontFamily: "Inter_700Bold" },
  hMrp: { fontSize: 11, fontFamily: "Inter_400Regular", textDecorationLine: "line-through" },
  hAction: { alignItems: "center" },
});
