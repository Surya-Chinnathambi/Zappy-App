import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProductCard } from "@/components/ProductCard";
import { useCart } from "@/context/CartContext";
import { useData, getProductById, searchProducts } from "@/context/DataContext";
import { useRecentlyViewed } from "@/context/RecentlyViewedContext";
import { useWishlist } from "@/context/WishlistContext";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

function StarRating({ rating, count }: { rating: number; count: number }) {
  const colors = useColors();
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View style={[starStyles.pill, { backgroundColor: "#16A34A" }]}>
        <Text style={starStyles.ratingNum}>{rating.toFixed(1)}</Text>
        <Feather name="star" size={11} color="#fff" />
      </View>
      <Text style={[starStyles.ratingCount, { color: colors.mutedForeground }]}>
        {count.toLocaleString()} ratings
      </Text>
    </View>
  );
}

const starStyles = StyleSheet.create({
  pill: { flexDirection: "row", alignItems: "center", gap: 3, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 4 },
  ratingNum: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  ratingCount: { fontSize: 13, fontFamily: "Inter_400Regular" },
});

function getExtraImages(baseImage: string) {
  const ids = [100, 200, 300, 400];
  return [
    baseImage,
    `https://picsum.photos/seed/${ids[0]}/400/400`,
    `https://picsum.photos/seed/${ids[1]}/400/400`,
    `https://picsum.photos/seed/${ids[2]}/400/400`,
  ];
}

function getSpecs(product: { name: string; unit: string; price: number; mrp: number }) {
  return [
    { label: "Net Weight", value: product.unit },
    { label: "Brand", value: "Zappy Fresh" },
    { label: "Country of Origin", value: "India" },
    { label: "Storage", value: "Cool & dry place" },
    { label: "Shelf Life", value: "3–7 days" },
    { label: "Type", value: "Fresh / Natural" },
  ];
}

function getHighlights(name: string) {
  return [
    "Farm-fresh, sourced directly from trusted farmers",
    "No preservatives or artificial colours",
    "Quality checked before packing",
    "Eco-friendly sustainable packaging",
  ];
}

function getRating(id: string) {
  const base = id.charCodeAt(0) % 10;
  const rating = 3.8 + (base / 10) * 1.2;
  const count = 120 + (id.charCodeAt(1) ?? 50) * 17;
  return { rating: Math.round(rating * 10) / 10, count };
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, addToCart, updateQuantity } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const { products } = useData();
  const { addRecentlyViewed } = useRecentlyViewed();
  const product = getProductById(products, id ?? "");
  const cartItem = items.find((i) => i.id === id);
  const quantity = cartItem?.quantity ?? 0;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    if (product) addRecentlyViewed(product);
  }, [product?.id]);
  const flatRef = useRef<FlatList>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  if (!product) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.foreground }]}>Product not found</Text>
      </View>
    );
  }

  const images = getExtraImages(product.image);
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const wishlisted = isWishlisted(product.id);
  const { rating, count } = getRating(product.id);
  const specs = getSpecs(product);
  const highlights = getHighlights(product.name);
  const similarProducts = products.filter(
    (p) => p.categoryId === product.categoryId && p.id !== product.id
  ).slice(0, 6);

  const headerOpacity = scrollY.interpolate({
    inputRange: [200, 280],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const handleAdd = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addToCart(product);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Animated header */}
      <Animated.View
        style={[
          styles.floatingHeader,
          {
            paddingTop: topPad,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            opacity: headerOpacity,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.floatBack}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.floatTitle, { color: colors.foreground }]} numberOfLines={1}>
          {product.name}
        </Text>
        <Pressable onPress={() => toggle(product)} style={styles.floatHeart}>
          <Feather name="heart" size={20} color={wishlisted ? "#EF4444" : colors.foreground} />
        </Pressable>
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
      >
        {/* Image gallery */}
        <View style={{ backgroundColor: colors.card }}>
          <FlatList
            ref={flatRef}
            data={images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, i) => String(i)}
            onMomentumScrollEnd={(e) =>
              setActiveImg(Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH))
            }
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={[styles.heroImg, { width: SCREEN_WIDTH }]} />
            )}
          />

          {/* Overlay buttons */}
          <Pressable
            onPress={() => router.back()}
            style={[styles.backBtn, { top: topPad + 10, backgroundColor: "rgba(255,255,255,0.9)" }]}
          >
            <Feather name="arrow-left" size={20} color="#222" />
          </Pressable>
          <Pressable
            onPress={() => toggle(product)}
            style={[styles.heartBtn, { top: topPad + 10, backgroundColor: "rgba(255,255,255,0.9)" }]}
          >
            <Feather name="heart" size={20} color={wishlisted ? "#EF4444" : "#555"} />
          </Pressable>

          {/* Discount badge */}
          {discount > 0 && (
            <View style={[styles.heroBadge, { backgroundColor: "#16A34A" }]}>
              <Text style={styles.heroBadgeText}>{discount}% OFF</Text>
            </View>
          )}

          {/* Image dot indicators */}
          <View style={styles.imgDots}>
            {images.map((_, i) => (
              <Pressable
                key={i}
                onPress={() => { flatRef.current?.scrollToIndex({ index: i, animated: true }); setActiveImg(i); }}
              >
                <View style={[styles.imgDot, i === activeImg && styles.imgDotActive]} />
              </Pressable>
            ))}
          </View>

          {/* Thumbnail row */}
          <FlatList
            data={images}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, i) => `thumb-${i}`}
            contentContainerStyle={{ padding: 10, gap: 8 }}
            renderItem={({ item, index }) => (
              <Pressable
                onPress={() => {
                  flatRef.current?.scrollToIndex({ index, animated: true });
                  setActiveImg(index);
                }}
                style={[
                  styles.thumb,
                  {
                    borderColor: activeImg === index ? colors.primary : colors.border,
                    borderWidth: activeImg === index ? 2 : 1,
                  },
                ]}
              >
                <Image source={{ uri: item }} style={styles.thumbImg} />
              </Pressable>
            )}
          />
        </View>

        {/* Product Info */}
        <View style={[styles.section, { backgroundColor: colors.card, marginTop: 6 }]}>
          {/* Tags */}
          <View style={styles.tagRow}>
            {product.tag && (
              <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                <Text style={styles.badgeText}>{product.tag.toUpperCase()}</Text>
              </View>
            )}
            {!product.inStock && (
              <View style={[styles.badge, { backgroundColor: "#EF4444" }]}>
                <Text style={styles.badgeText}>OUT OF STOCK</Text>
              </View>
            )}
          </View>

          <Text style={[styles.productName, { color: colors.foreground }]}>{product.name}</Text>
          <Text style={[styles.productUnit, { color: colors.mutedForeground }]}>{product.unit}</Text>

          <StarRating rating={rating} count={count} />

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.foreground }]}>₹{product.price}</Text>
            {product.mrp > product.price && (
              <>
                <Text style={[styles.mrp, { color: colors.mutedForeground }]}>₹{product.mrp}</Text>
                <View style={[styles.saveBadge, { backgroundColor: "#DCFCE7" }]}>
                  <Text style={[styles.saveText, { color: "#16A34A" }]}>Save ₹{product.mrp - product.price}</Text>
                </View>
              </>
            )}
          </View>

          {/* Delivery info */}
          <View style={[styles.deliveryRow, { backgroundColor: colors.accent }]}>
            <Feather name="zap" size={14} color={colors.primary} />
            <Text style={[styles.deliveryText, { color: colors.primary }]}>
              Delivery in <Text style={{ fontFamily: "Inter_700Bold" }}>10-15 minutes</Text>
            </Text>
            <View style={[styles.etaDot, { backgroundColor: "#16A34A" }]} />
          </View>
        </View>

        {/* Available Offers */}
        <View style={[styles.section, { backgroundColor: colors.card, marginTop: 6 }]}>
          <View style={styles.sectionHeader}>
            <Feather name="tag" size={16} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Available Offers</Text>
          </View>
          {[
            { code: "ZAPPY20", desc: "20% off up to ₹100 with code ZAPPY20" },
            { code: "FREEDEL", desc: "Free delivery on all orders — code FREEDEL" },
            { code: "FLAT50", desc: "Flat ₹50 off on orders above ₹299 — code FLAT50" },
          ].map((offer) => (
            <View key={offer.code} style={styles.offerRow}>
              <Feather name="check-circle" size={14} color="#16A34A" />
              <View style={{ flex: 1 }}>
                <Text style={[styles.offerCode, { color: colors.primary }]}>{offer.code}</Text>
                <Text style={[styles.offerDesc, { color: colors.foreground }]}>{offer.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Highlights */}
        <View style={[styles.section, { backgroundColor: colors.card, marginTop: 6 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Highlights</Text>
          {highlights.map((h, i) => (
            <View key={i} style={styles.highlightRow}>
              <View style={[styles.highlightDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.highlightText, { color: colors.foreground }]}>{h}</Text>
            </View>
          ))}
        </View>

        {/* Description */}
        <View style={[styles.section, { backgroundColor: colors.card, marginTop: 6 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About this Product</Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>{product.description}</Text>
        </View>

        {/* Specifications */}
        <View style={[styles.section, { backgroundColor: colors.card, marginTop: 6 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Product Specifications</Text>
          {specs.map((s, i) => (
            <View
              key={s.label}
              style={[
                styles.specRow,
                { borderBottomColor: colors.border, backgroundColor: i % 2 === 0 ? colors.muted + "40" : "transparent" },
              ]}
            >
              <Text style={[styles.specLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
              <Text style={[styles.specValue, { color: colors.foreground }]}>{s.value}</Text>
            </View>
          ))}
        </View>

        {/* Ratings breakdown */}
        <View style={[styles.section, { backgroundColor: colors.card, marginTop: 6 }]}>
          <View style={styles.ratingsHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Ratings & Reviews</Text>
            <View style={[styles.bigRating, { backgroundColor: colors.accent }]}>
              <Text style={[styles.bigRatingNum, { color: colors.primary }]}>{rating.toFixed(1)}</Text>
              <Feather name="star" size={18} color={colors.primary} />
              <Text style={[styles.bigRatingCount, { color: colors.mutedForeground }]}>{count.toLocaleString()}</Text>
            </View>
          </View>
          {[5, 4, 3, 2, 1].map((star) => {
            const pct = star === 5 ? 58 : star === 4 ? 24 : star === 3 ? 11 : star === 2 ? 4 : 3;
            return (
              <View key={star} style={styles.ratingBarRow}>
                <Text style={[styles.ratingBarLabel, { color: colors.mutedForeground }]}>{star}</Text>
                <Feather name="star" size={11} color="#F59E0B" />
                <View style={[styles.ratingBarTrack, { backgroundColor: colors.border }]}>
                  <View style={[styles.ratingBarFill, { width: `${pct}%`, backgroundColor: pct > 30 ? "#16A34A" : pct > 10 ? "#F59E0B" : "#EF4444" }]} />
                </View>
                <Text style={[styles.ratingBarPct, { color: colors.mutedForeground }]}>{pct}%</Text>
              </View>
            );
          })}
        </View>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <View style={[styles.section, { marginTop: 6 }]}>
            <View style={[styles.sectionHeaderRow, { marginBottom: 12 }]}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Similar Products</Text>
              <Pressable onPress={() => router.push(`/category/${product.categoryId}` as any)}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
              </Pressable>
            </View>
            <FlatList
              data={similarProducts}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(p) => p.id}
              renderItem={({ item }) => (
                <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} />
              )}
              contentContainerStyle={{ paddingRight: 16 }}
            />
          </View>
        )}
      </Animated.ScrollView>

      {/* Sticky Footer */}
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
        <View style={styles.footerLeft}>
          <Text style={[styles.footerPriceLabel, { color: colors.mutedForeground }]}>Price</Text>
          <Text style={[styles.footerPrice, { color: colors.foreground }]}>₹{product.price}</Text>
          {product.mrp > product.price && (
            <Text style={[styles.footerMrp, { color: colors.mutedForeground }]}>₹{product.mrp}</Text>
          )}
        </View>

        {quantity === 0 ? (
          <Pressable onPress={handleAdd} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
            <Feather name="shopping-cart" size={17} color="#fff" />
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
  floatingHeader: {
    position: "absolute", top: 0, left: 0, right: 0, zIndex: 10,
    flexDirection: "row", alignItems: "center",
    paddingBottom: 10, paddingHorizontal: 16, gap: 12,
    borderBottomWidth: 1,
  },
  floatBack: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  floatTitle: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold" },
  floatHeart: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  heroImg: { height: 300, resizeMode: "cover" },
  backBtn: { position: "absolute", left: 14, width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  heartBtn: { position: "absolute", right: 14, width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  heroBadge: { position: "absolute", bottom: 56, left: 14, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  heroBadgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
  imgDots: { flexDirection: "row", justifyContent: "center", gap: 5, paddingVertical: 6 },
  imgDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#ddd" },
  imgDotActive: { width: 14, backgroundColor: "#0C831F" },
  thumb: { width: 56, height: 56, borderRadius: 8, overflow: "hidden" },
  thumbImg: { width: "100%", height: "100%", resizeMode: "cover" },
  section: { paddingHorizontal: 16, paddingVertical: 14 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 0 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
  tagRow: { flexDirection: "row", gap: 6, marginBottom: 8 },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#fff" },
  productName: { fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 28, marginBottom: 4 },
  productUnit: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 10 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12, marginBottom: 12 },
  price: { fontSize: 26, fontFamily: "Inter_700Bold" },
  mrp: { fontSize: 16, fontFamily: "Inter_400Regular", textDecorationLine: "line-through" },
  saveBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  saveText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  deliveryRow: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  deliveryText: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium" },
  etaDot: { width: 7, height: 7, borderRadius: 3.5 },
  offerRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 10 },
  offerCode: { fontSize: 12, fontFamily: "Inter_700Bold" },
  offerDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  highlightRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 8 },
  highlightDot: { width: 7, height: 7, borderRadius: 3.5, marginTop: 7 },
  highlightText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  description: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22, marginTop: 8 },
  specRow: { flexDirection: "row", paddingVertical: 10, paddingHorizontal: 10, borderRadius: 6 },
  specLabel: { width: 130, fontSize: 13, fontFamily: "Inter_500Medium" },
  specValue: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular" },
  ratingsHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  bigRating: { alignItems: "center", borderRadius: 10, padding: 10, gap: 2 },
  bigRatingNum: { fontSize: 28, fontFamily: "Inter_700Bold" },
  bigRatingCount: { fontSize: 11, fontFamily: "Inter_400Regular" },
  ratingBarRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  ratingBarLabel: { fontSize: 12, fontFamily: "Inter_500Medium", width: 10 },
  ratingBarTrack: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  ratingBarFill: { height: "100%", borderRadius: 3 },
  ratingBarPct: { fontSize: 11, fontFamily: "Inter_400Regular", width: 30 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1, gap: 16 },
  footerLeft: { flexDirection: "column" },
  footerPriceLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  footerPrice: { fontSize: 22, fontFamily: "Inter_700Bold" },
  footerMrp: { fontSize: 12, fontFamily: "Inter_400Regular", textDecorationLine: "line-through" },
  addBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 12, paddingVertical: 14, gap: 8 },
  addBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  qtyControl: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 2, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 8 },
  qtyBtn: { paddingHorizontal: 12 },
  qtyNum: { fontSize: 20, fontFamily: "Inter_700Bold" },
});
