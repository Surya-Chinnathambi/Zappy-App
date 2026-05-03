import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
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
import { BannerAdsCarousel, TileAdsRow } from "@/components/AdsCarousel";
import { ProductCard } from "@/components/ProductCard";
import { SearchBar } from "@/components/SearchBar";
import { useCart } from "@/context/CartContext";
import { useData, getFeaturedProducts, getOfferProducts, getTopPicksProducts } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import { useRecentlyViewed } from "@/context/RecentlyViewedContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { itemCount, total } = useCart();
  const { user, isLoggedIn } = useAuth();
  const { products, categories, loading, error, refresh } = useData();
  const { recentlyViewed } = useRecentlyViewed();
  const featured = getFeaturedProducts(products);
  const offerProducts = getOfferProducts(products);
  const topPicks = getTopPicksProducts(products);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.4, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerTop}>
          <Pressable style={styles.locationRow} onPress={() => router.push("/(tabs)/profile")}>
            <Feather name="map-pin" size={16} color={colors.primary} />
            <View style={styles.locationText}>
              <View style={styles.deliverRow}>
                <Animated.View style={[styles.liveDot, { backgroundColor: colors.primary, transform: [{ scale: pulseAnim }] }]} />
                <Text style={[styles.deliveryIn, { color: colors.foreground }]}>
                  Delivery in <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold" }}>10 minutes</Text>
                </Text>
              </View>
              <View style={styles.areaRow}>
                <Text style={[styles.address, { color: user?.address ? colors.foreground : colors.mutedForeground }]} numberOfLines={1}>
                  {user?.address ? user.address : isLoggedIn ? "Add delivery address" : "Set delivery location"}
                </Text>
                <Feather name="chevron-down" size={12} color={colors.primary} />
              </View>
            </View>
          </Pressable>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => router.push("/notifications")}
              style={[styles.iconBtn, { backgroundColor: colors.muted }]}
            >
              <Feather name="bell" size={18} color={colors.foreground} />
            </Pressable>
            <Pressable
              onPress={() => router.push("/(tabs)/profile")}
              style={[styles.iconBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="user" size={18} color="#fff" />
            </Pressable>
          </View>
        </View>
        <Pressable onPress={() => router.push("/(tabs)/search")}>
          <View pointerEvents="none">
            <SearchBar value="" onChangeText={() => {}} />
          </View>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>Loading products...</Text>
        </View>
      ) : error ? (
        <View style={styles.loadingContainer}>
          <Feather name="wifi-off" size={36} color={colors.mutedForeground} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>{error}</Text>
          <Pressable onPress={refresh} style={[styles.retryBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: itemCount > 0 ? 110 : (Platform.OS === "web" ? 34 : 20) + 70 },
          ]}
        >
          {/* Section 1: Promotional Ads Carousel (banner type) */}
          <View style={styles.section}>
            <BannerAdsCarousel />
          </View>

          {/* Categories */}
          {categories.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Shop by Category</Text>
                <Pressable onPress={() => router.push("/(tabs)/search")}>
                  <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
                </Pressable>
              </View>
              <FlatList
                data={categories}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(c) => c.id}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => router.push(`/category/${item.id}`)}
                    style={[styles.categoryCard, { backgroundColor: item.color + "25" }]}
                  >
                    {item.image ? (
                      <Image source={item.image} style={styles.categoryImage} />
                    ) : (
                      <View style={[styles.categoryImage, { backgroundColor: item.color + "40", borderRadius: 12, alignItems: "center", justifyContent: "center" }]}>
                        <Text style={{ fontSize: 28 }}>{item.name[0]}</Text>
                      </View>
                    )}
                    <Text style={[styles.categoryName, { color: colors.foreground }]} numberOfLines={2}>
                      {item.name}
                    </Text>
                  </Pressable>
                )}
                contentContainerStyle={{ paddingRight: 16 }}
              />
            </View>
          )}

          {/* Bestsellers */}
          {featured.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🔥 Bestsellers</Text>
                <Pressable onPress={() => router.push("/(tabs)/search")}>
                  <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
                </Pressable>
              </View>
              <FlatList
                data={featured}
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

          {/* Offers banner */}
          <Pressable
            onPress={() => router.push("/offers")}
            style={[styles.offersBanner, { backgroundColor: "#FFF7ED", borderColor: "#FED7AA" }]}
          >
            <View>
              <Text style={[styles.offersBannerTitle, { color: "#C2410C" }]}>🎁 Coupons & Offers</Text>
              <Text style={[styles.offersBannerSub, { color: "#EA580C" }]}>
                Save up to 30% on your order
              </Text>
            </View>
            <View style={[styles.offersBannerBtn, { backgroundColor: "#F97316" }]}>
              <Text style={styles.offersBannerBtnText}>View</Text>
              <Feather name="arrow-right" size={14} color="#fff" />
            </View>
          </Pressable>

          {/* Top Picks for You */}
          {topPicks.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>💚 Top Picks for You</Text>
                <Pressable onPress={() => router.push("/(tabs)/search")}>
                  <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
                </Pressable>
              </View>
              <FlatList
                data={topPicks}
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

          {/* Today's Deals */}
          {offerProducts.length > 0 && (
            <View style={styles.section}>
              <View style={[styles.offerHeader, { backgroundColor: colors.secondary }]}>
                <Feather name="tag" size={16} color="#1a1a1a" />
                <Text style={[styles.offerTitle, { color: colors.foreground }]}>Today's Deals</Text>
              </View>
              <FlatList
                data={offerProducts}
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

          {/* Recently Viewed */}
          {recentlyViewed.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🕐 Recently Viewed</Text>
                <Text style={[styles.productCount, { color: colors.mutedForeground }]}>
                  {recentlyViewed.length} item{recentlyViewed.length !== 1 ? "s" : ""}
                </Text>
              </View>
              <FlatList
                data={recentlyViewed}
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

          {/* Section 2: Deal Tile Ads (tile type) */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🎯 Deals & Offers</Text>
            </View>
            <TileAdsRow />
          </View>

          {/* All products grid */}
          {products.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>All Products</Text>
                <Text style={[styles.productCount, { color: colors.mutedForeground }]}>
                  {products.length} items
                </Text>
              </View>
              <View style={styles.productsGrid}>
                {products.slice(0, 6).map((item) => (
                  <View key={item.id} style={styles.gridItem}>
                    <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} />
                  </View>
                ))}
              </View>
              {products.length > 6 && (
                <Pressable
                  onPress={() => router.push("/(tabs)/search")}
                  style={[styles.seeMoreBtn, { borderColor: colors.primary }]}
                >
                  <Text style={[styles.seeMoreText, { color: colors.primary }]}>
                    See all {products.length} products
                  </Text>
                  <Feather name="arrow-right" size={14} color={colors.primary} />
                </Pressable>
              )}
            </View>
          )}
        </ScrollView>
      )}

      {/* Cart floating bar */}
      {itemCount > 0 && (
        <Pressable
          onPress={() => router.push("/(tabs)/cart")}
          style={[
            styles.cartBar,
            {
              backgroundColor: colors.primary,
              bottom: (Platform.OS === "web" ? 34 : insets.bottom) + 62,
            },
          ]}
        >
          <View style={[styles.cartCount, { backgroundColor: "rgba(255,255,255,0.25)" }]}>
            <Text style={styles.cartCountText}>{itemCount}</Text>
          </View>
          <Text style={styles.cartBarText}>View Cart</Text>
          <Text style={styles.cartBarTotal}>₹{total}</Text>
          <Feather name="arrow-right" size={16} color="#fff" />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 10 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  locationText: { flex: 1 },
  deliverRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  liveDot: { width: 7, height: 7, borderRadius: 3.5 },
  deliveryIn: { fontSize: 14, fontFamily: "Inter_500Medium" },
  areaRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 1 },
  address: { fontSize: 12, fontFamily: "Inter_400Regular" },
  headerActions: { flexDirection: "row", gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  loadingText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  retryBtn: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 4 },
  section: { marginBottom: 20 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
  productCount: { fontSize: 12, fontFamily: "Inter_400Regular" },
  categoryCard: { width: 90, alignItems: "center", borderRadius: 14, padding: 10, marginRight: 10 },
  categoryImage: { width: 56, height: 56, borderRadius: 12 },
  categoryName: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center", marginTop: 6, lineHeight: 15 },
  offersBanner: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 20 },
  offersBannerTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 2 },
  offersBannerSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  offersBannerBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7 },
  offersBannerBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  offerHeader: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, marginBottom: 12, alignSelf: "flex-start" },
  offerTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  productsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  gridItem: { width: "47%" },
  seeMoreBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderWidth: 1.5, borderRadius: 10, paddingVertical: 12, marginTop: 8 },
  seeMoreText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  cartBar: { position: "absolute", left: 16, right: 16, borderRadius: 14, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 13, gap: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 8 },
  cartCount: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  cartCountText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  cartBarText: { flex: 1, color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  cartBarTotal: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
});
