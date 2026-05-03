import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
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
import { useLoyalty, TIER_COLORS } from "@/context/LoyaltyContext";

const PRIMARY = "#0C831F";

function FlashSaleTimer() {
  const endMs = useRef(Date.now() + 5 * 3600000 + 23 * 60000 + 47000).current;
  const [rem, setRem] = useState(endMs - Date.now());
  useEffect(() => {
    const t = setInterval(() => {
      const r = endMs - Date.now();
      if (r <= 0) { clearInterval(t); setRem(0); return; }
      setRem(r);
    }, 1000);
    return () => clearInterval(t);
  }, []);
  const h = Math.floor(rem / 3600000);
  const m = Math.floor((rem % 3600000) / 60000);
  const s = Math.floor((rem % 60000) / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      {[h, m, s].map((v, i) => (
        <React.Fragment key={i}>
          <View style={{ backgroundColor: "rgba(255,255,255,0.95)", borderRadius: 6, paddingHorizontal: 7, paddingVertical: 4, minWidth: 30, alignItems: "center" }}>
            <Text style={{ fontSize: 13, fontFamily: "Inter_700Bold", color: "#EF4444" }}>{pad(v)}</Text>
          </View>
          {i < 2 && <Text style={{ color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" }}>:</Text>}
        </React.Fragment>
      ))}
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { itemCount, total } = useCart();
  const { user, isLoggedIn } = useAuth();
  const { products, categories, loading, error, refresh } = useData();
  const { recentlyViewed } = useRecentlyViewed();
  const { coins, tier } = useLoyalty();
  const tierColors = TIER_COLORS[tier];
  const featured = getFeaturedProducts(products);
  const offerProducts = getOfferProducts(products);
  const topPicks = getTopPicksProducts(products);
  const [gridFilter, setGridFilter] = useState<string | null>(null);
  const [gridExpanded, setGridExpanded] = useState(false);
  const newArrivals = useMemo(() => {
    const seenIds = new Set([...featured.map((p) => p.id), ...offerProducts.map((p) => p.id)]);
    return products.filter((p) => p.inStock && !seenIds.has(p.id)).slice(0, 8);
  }, [products, featured, offerProducts]);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.5, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* ── Green Header (Blinkit/Zepto style) ── */}
      <View style={[styles.header, { paddingTop: topPad + 10 }]}>
        <View style={styles.headerTop}>
          {/* Location / delivery info */}
          <Pressable style={styles.locationRow} onPress={() => router.push("/(tabs)/profile")}>
            <Feather name="map-pin" size={16} color="rgba(255,255,255,0.85)" />
            <View style={styles.locationText}>
              <View style={styles.deliverRow}>
                <Animated.View style={[styles.liveDot, { transform: [{ scale: pulseAnim }] }]} />
                <Text style={styles.deliveryIn}>
                  Delivery in{" "}
                  <Text style={styles.deliveryBold}>10 minutes</Text>
                </Text>
              </View>
              <View style={styles.areaRow}>
                <Text style={styles.address} numberOfLines={1}>
                  {user?.address
                    ? user.address
                    : isLoggedIn
                    ? "Add delivery address"
                    : "Set delivery location"}
                </Text>
                <Feather name="chevron-down" size={12} color="rgba(255,255,255,0.7)" />
              </View>
            </View>
          </Pressable>

          {/* Action icons */}
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => router.push("/notifications")}
              style={styles.iconBtn}
            >
              <Feather name="bell" size={18} color="#fff" />
            </Pressable>
            <Pressable
              onPress={() => router.push("/(tabs)/profile")}
              style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.25)" }]}
            >
              <Feather name="user" size={18} color="#fff" />
            </Pressable>
          </View>
        </View>

        {/* Search bar — white on green */}
        <Pressable onPress={() => router.push("/(tabs)/search")}>
          <View pointerEvents="none">
            <SearchBar value="" onChangeText={() => {}} />
          </View>
        </Pressable>
      </View>

      {/* ── Body ── */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={PRIMARY} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>Loading products...</Text>
        </View>
      ) : error ? (
        <View style={styles.loadingContainer}>
          <Feather name="wifi-off" size={36} color={colors.mutedForeground} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>{error}</Text>
          <Pressable onPress={refresh} style={[styles.retryBtn, { backgroundColor: PRIMARY }]}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: itemCount > 0 ? 120 : (Platform.OS === "web" ? 34 : 20) + 70 },
          ]}
        >
          {/* Promotional Ads Carousel */}
          <View style={styles.section}>
            <BannerAdsCarousel />
          </View>

          {/* ── Shop by Category ── */}
          {categories.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.titleAccent} />
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Shop by Category</Text>
                </View>
                <Pressable onPress={() => router.push("/(tabs)/search")} style={styles.seeAllBtn}>
                  <Text style={styles.seeAllText}>See all</Text>
                  <Feather name="chevron-right" size={13} color={PRIMARY} />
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
                    style={styles.categoryCard}
                  >
                    <View style={[styles.categoryCircle, { backgroundColor: item.color + "22" }]}>
                      {item.image ? (
                        <Image source={item.image} style={styles.categoryImage} />
                      ) : (
                        <Text style={{ fontSize: 26 }}>{item.name[0]}</Text>
                      )}
                    </View>
                    <Text style={[styles.categoryName, { color: colors.foreground }]} numberOfLines={2}>
                      {item.name}
                    </Text>
                  </Pressable>
                )}
                contentContainerStyle={{ paddingRight: 8 }}
              />
            </View>
          )}

          {/* ── Bestsellers ── */}
          {featured.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.titleAccent} />
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🔥 Bestsellers</Text>
                </View>
                <Pressable onPress={() => router.push("/(tabs)/search")} style={styles.seeAllBtn}>
                  <Text style={styles.seeAllText}>See all</Text>
                  <Feather name="chevron-right" size={13} color={PRIMARY} />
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
                contentContainerStyle={{ paddingRight: 8 }}
              />
            </View>
          )}

          {/* Coupons & Offers banner */}
          <Pressable
            onPress={() => router.push("/offers")}
            style={styles.offersBanner}
          >
            <View>
              <Text style={styles.offersBannerTitle}>🎁 Coupons & Offers</Text>
              <Text style={styles.offersBannerSub}>Save up to 30% on your order</Text>
            </View>
            <View style={styles.offersBannerBtn}>
              <Text style={styles.offersBannerBtnText}>View</Text>
              <Feather name="arrow-right" size={14} color="#fff" />
            </View>
          </Pressable>

          {/* ── 🧺 Smart Baskets ── */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.titleAccent, { backgroundColor: "#D97706" }]} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🧺 Smart Baskets</Text>
              </View>
              <Pressable onPress={() => router.push("/smart-basket" as any)} style={styles.seeAllBtn}>
                <Text style={styles.seeAllText}>See all</Text>
                <Feather name="chevron-right" size={13} color={PRIMARY} />
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 8 }}>
              {[
                { id: "breakfast", name: "Breakfast Essentials", emoji: "🌅", tagline: "Start your day right", bg: "#FFF8E7", accent: "#D97706" },
                { id: "fruits_veggies", name: "Fresh Farm Pack", emoji: "🥦", tagline: "Farm to your door", bg: "#F0FDF4", accent: "#16A34A" },
                { id: "snacks", name: "Snack Attack", emoji: "🍟", tagline: "For munch moments", bg: "#FFF1F2", accent: "#E11D48" },
                { id: "healthy", name: "Healthy Living", emoji: "🥗", tagline: "Nourish your body", bg: "#F0F9FF", accent: "#0284C7" },
                { id: "family", name: "Family Staples", emoji: "👨‍👩‍👧‍👦", tagline: "Never run out", bg: "#FAF5FF", accent: "#7C3AED" },
              ].map((b) => (
                <Pressable
                  key={b.id}
                  onPress={() => router.push("/smart-basket" as any)}
                  style={[styles.basketChip, { backgroundColor: b.bg, borderColor: b.accent + "40" }]}
                >
                  <Text style={styles.basketChipEmoji}>{b.emoji}</Text>
                  <View>
                    <Text style={[styles.basketChipName, { color: colors.foreground }]}>{b.name}</Text>
                    <Text style={[styles.basketChipTagline, { color: b.accent }]}>{b.tagline}</Text>
                  </View>
                  <Feather name="chevron-right" size={14} color={b.accent} />
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* ── Zappy Coins Teaser ── */}
          <Pressable
            onPress={() => router.push("/zappy-coins" as any)}
            style={[styles.coinsBanner, { backgroundColor: tierColors.bg, borderColor: tierColors.border }]}
          >
            <View style={[styles.coinsBannerLeft, { backgroundColor: tierColors.border + "60" }]}>
              <Text style={{ fontSize: 28 }}>🪙</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.coinsBannerTitle, { color: tierColors.text }]}>
                {isLoggedIn ? `${coins} Zappy Coins · ${tier}` : "Earn Zappy Coins"}
              </Text>
              <Text style={[styles.coinsBannerSub, { color: tierColors.text + "cc" }]}>
                {isLoggedIn
                  ? "Earn 1 coin per ₹10 spent · Unlock rewards"
                  : "Login & earn coins on every order"}
              </Text>
            </View>
            <View style={[styles.coinsBannerBtn, { backgroundColor: tierColors.text }]}>
              <Text style={styles.coinsBannerBtnText}>View</Text>
            </View>
          </Pressable>

          {/* ── Top Picks for You ── */}
          {topPicks.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.titleAccent} />
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>💚 Top Picks for You</Text>
                </View>
                <Pressable onPress={() => router.push("/(tabs)/search")} style={styles.seeAllBtn}>
                  <Text style={styles.seeAllText}>See all</Text>
                  <Feather name="chevron-right" size={13} color={PRIMARY} />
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
                contentContainerStyle={{ paddingRight: 8 }}
              />
            </View>
          )}

          {/* ── ⚡ Flash Sale ── */}
          {offerProducts.length > 0 && (
            <View style={styles.flashSaleSection}>
              <View style={styles.flashSaleHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={{ fontSize: 20 }}>⚡</Text>
                  <Text style={styles.flashSaleTitle}>Flash Sale</Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={styles.flashSaleEnds}>Ends in</Text>
                  <FlashSaleTimer />
                </View>
              </View>
              <FlatList
                data={offerProducts}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(p) => p.id}
                renderItem={({ item }) => (
                  <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} />
                )}
                contentContainerStyle={{ paddingRight: 8 }}
              />
            </View>
          )}

          {/* ── 🆕 New Arrivals ── */}
          {newArrivals.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={[styles.titleAccent, { backgroundColor: "#3B82F6" }]} />
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🆕 New Arrivals</Text>
                </View>
                <Pressable onPress={() => router.push("/(tabs)/search")} style={styles.seeAllBtn}>
                  <Text style={styles.seeAllText}>See all</Text>
                  <Feather name="chevron-right" size={13} color={PRIMARY} />
                </Pressable>
              </View>
              <FlatList
                data={newArrivals}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(p) => p.id}
                renderItem={({ item }) => (
                  <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} />
                )}
                contentContainerStyle={{ paddingRight: 8 }}
              />
            </View>
          )}

          {/* ── Recently Viewed ── */}
          {recentlyViewed.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={[styles.titleAccent, { backgroundColor: "#8B5CF6" }]} />
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🕐 Recently Viewed</Text>
                </View>
              </View>
              <FlatList
                data={recentlyViewed}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(p) => p.id}
                renderItem={({ item }) => (
                  <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} />
                )}
                contentContainerStyle={{ paddingRight: 8 }}
              />
            </View>
          )}

          {/* ── Deals & Offers (Ad Tiles) ── */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.titleAccent, { backgroundColor: "#EF4444" }]} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🎯 Deals & Offers</Text>
              </View>
            </View>
            <TileAdsRow />
          </View>

          {/* ── All Products Grid ── */}
          {products.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.titleAccent} />
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>All Products</Text>
                </View>
                <Text style={[styles.productCount, { color: colors.mutedForeground }]}>
                  {(gridFilter ? products.filter((p) => p.inStock && p.categoryId === gridFilter) : products.filter((p) => p.inStock)).length} items
                </Text>
              </View>

              {/* Category filter chips */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
                <Pressable
                  onPress={() => { setGridFilter(null); setGridExpanded(false); }}
                  style={[styles.gridChip, { backgroundColor: !gridFilter ? PRIMARY : colors.muted + "99", borderColor: !gridFilter ? PRIMARY : "transparent" }]}
                >
                  <Text style={[styles.gridChipText, { color: !gridFilter ? "#fff" : colors.mutedForeground }]}>All</Text>
                </Pressable>
                {categories.map((cat) => {
                  const active = gridFilter === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => { setGridFilter(active ? null : cat.id); setGridExpanded(false); }}
                      style={[styles.gridChip, { backgroundColor: active ? PRIMARY : colors.muted + "99", borderColor: active ? PRIMARY : "transparent" }]}
                    >
                      <Text style={[styles.gridChipText, { color: active ? "#fff" : colors.mutedForeground }]}>{cat.name}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Products grid with expand/collapse */}
              {(() => {
                const filtered = gridFilter
                  ? products.filter((p) => p.inStock && p.categoryId === gridFilter)
                  : products.filter((p) => p.inStock);
                const LIMIT = 12;
                const displayed = gridExpanded ? filtered : filtered.slice(0, LIMIT);
                return (
                  <>
                    <View style={styles.productsGrid}>
                      {displayed.map((item) => (
                        <View key={item.id} style={styles.gridItem}>
                          <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} />
                        </View>
                      ))}
                    </View>
                    {filtered.length > LIMIT && (
                      <Pressable
                        onPress={() => setGridExpanded(!gridExpanded)}
                        style={[styles.seeMoreBtn, { borderColor: PRIMARY }]}
                      >
                        <Text style={[styles.seeMoreText, { color: PRIMARY }]}>
                          {gridExpanded ? "Show Less" : `Show ${filtered.length - LIMIT} more products`}
                        </Text>
                        <Feather name={gridExpanded ? "chevron-up" : "chevron-down"} size={14} color={PRIMARY} />
                      </Pressable>
                    )}
                  </>
                );
              })()}
            </View>
          )}
        </ScrollView>
      )}

      {/* ── Cart floating bar ── */}
      {itemCount > 0 && (
        <Pressable
          onPress={() => router.push("/(tabs)/cart")}
          style={[
            styles.cartBar,
            {
              backgroundColor: PRIMARY,
              bottom: (Platform.OS === "web" ? 34 : insets.bottom) + 64,
            },
          ]}
        >
          <View style={styles.cartCountBadge}>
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

  /* ── Header ── */
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: PRIMARY,
    gap: 12,
    ...(Platform.OS === "web"
      ? { boxShadow: "0 2px 12px rgba(12,131,31,0.25)" } as any
      : { elevation: 6, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 8 }),
  },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  locationText: { flex: 1 },
  deliverRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#FBBF24" },
  deliveryIn: { fontSize: 14, fontFamily: "Inter_500Medium", color: "#fff" },
  deliveryBold: { fontFamily: "Inter_700Bold", color: "#FBBF24" },
  areaRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  address: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.82)" },
  headerActions: { flexDirection: "row", gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  /* ── Loading / Error ── */
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  loadingText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  retryBtn: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },

  /* ── Content ── */
  content: { paddingHorizontal: 16, paddingTop: 20, gap: 4 },
  section: { marginBottom: 24 },

  /* ── Section header ── */
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  titleAccent: {
    width: 4,
    height: 20,
    borderRadius: 2,
    backgroundColor: PRIMARY,
  },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  seeAllBtn: { flexDirection: "row", alignItems: "center", gap: 2 },
  seeAllText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: PRIMARY },
  productCount: { fontSize: 12, fontFamily: "Inter_400Regular" },

  /* ── Categories ── */
  categoryCard: { width: 76, alignItems: "center", marginRight: 12 },
  categoryCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  categoryImage: { width: 62, height: 62, borderRadius: 31 },
  categoryName: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    marginTop: 7,
    lineHeight: 15,
  },

  /* ── Offers banner ── */
  offersBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
  },
  offersBannerTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#C2410C", marginBottom: 2 },
  offersBannerSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#EA580C" },
  offersBannerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#F97316",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  offersBannerBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },

  /* ── Flash Sale ── */
  flashSaleSection: {
    backgroundColor: "#0F172A",
    borderRadius: 16,
    padding: 16,
    paddingBottom: 8,
    marginBottom: 24,
  },
  flashSaleHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  flashSaleTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  flashSaleEnds: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.65)" },

  /* ── Grid chips ── */
  gridChip: { borderRadius: 20, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 7 },
  gridChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },

  /* ── Products grid ── */
  productsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  gridItem: { width: "47%" },
  seeMoreBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 13,
    marginTop: 10,
  },
  seeMoreText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },

  /* ── Smart Baskets chips ── */
  basketChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minWidth: 200,
  },
  basketChipEmoji: { fontSize: 28 },
  basketChipName: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 2 },
  basketChipTagline: { fontSize: 11, fontFamily: "Inter_400Regular" },

  /* ── Zappy Coins banner ── */
  coinsBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    marginBottom: 24,
  },
  coinsBannerLeft: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  coinsBannerTitle: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 2 },
  coinsBannerSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  coinsBannerBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  coinsBannerBtnText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },

  /* ── Cart floating bar ── */
  cartBar: {
    position: "absolute",
    left: 16,
    right: 16,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
    ...(Platform.OS === "web"
      ? { boxShadow: "0 4px 20px rgba(12,131,31,0.4)" } as any
      : { elevation: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10 }),
  },
  cartCountBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  cartCountText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  cartBarText: { flex: 1, color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  cartBarTotal: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
});
