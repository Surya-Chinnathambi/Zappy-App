import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BannerCarousel } from "@/components/BannerCarousel";
import { ProductCard } from "@/components/ProductCard";
import { SearchBar } from "@/components/SearchBar";
import { useCart } from "@/context/CartContext";
import { useData, getFeaturedProducts, getOfferProducts } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { itemCount, total } = useCart();
  const { products, categories, loading, error } = useData();
  const featured = getFeaturedProducts(products);
  const offerProducts = getOfferProducts(products);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.headerTop}>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={16} color={colors.primary} />
            <View style={styles.locationText}>
              <Text style={[styles.deliveryIn, { color: colors.foreground }]}>
                Delivery in{" "}
                <Text style={{ color: colors.primary }}>10 minutes</Text>
              </Text>
              <Text style={[styles.address, { color: colors.mutedForeground }]} numberOfLines={1}>
                MG Road, Bangalore
              </Text>
            </View>
            <Feather name="chevron-down" size={16} color={colors.foreground} />
          </View>
          <Pressable
            onPress={() => router.push("/profile")}
            style={[styles.profileBtn, { backgroundColor: colors.muted }]}
          >
            <Feather name="user" size={18} color={colors.foreground} />
          </Pressable>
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
          <Text style={[styles.loadingText, { color: colors.destructive }]}>{error}</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: itemCount > 0 ? 100 : (Platform.OS === "web" ? 34 : 20) + 70 },
          ]}
        >
          <View style={styles.section}>
            <BannerCarousel />
          </View>

          {categories.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Shop by Category
              </Text>
              <FlatList
                data={categories}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(c) => c.id}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => router.push(`/category/${item.id}`)}
                    style={[styles.categoryCard, { backgroundColor: item.color }]}
                  >
                    {item.image ? (
                      <Image source={item.image} style={styles.categoryImage} />
                    ) : (
                      <View style={[styles.categoryImage, { backgroundColor: item.color, borderRadius: 10, alignItems: "center", justifyContent: "center" }]}>
                        <Text style={{ fontSize: 26 }}>{item.name[0]}</Text>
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

          {featured.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Bestsellers
                </Text>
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
                  <ProductCard
                    product={item}
                    onPress={() => router.push(`/product/${item.id}`)}
                  />
                )}
                contentContainerStyle={{ paddingRight: 16 }}
              />
            </View>
          )}

          {offerProducts.length > 0 && (
            <View style={styles.section}>
              <View style={[styles.offerHeader, { backgroundColor: colors.secondary }]}>
                <Feather name="tag" size={16} color="#1a1a1a" />
                <Text style={[styles.offerTitle, { color: colors.foreground }]}>
                  Today's Deals
                </Text>
              </View>
              <FlatList
                data={offerProducts}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(p) => p.id}
                renderItem={({ item }) => (
                  <ProductCard
                    product={item}
                    onPress={() => router.push(`/product/${item.id}`)}
                  />
                )}
                contentContainerStyle={{ paddingRight: 16 }}
              />
            </View>
          )}
        </ScrollView>
      )}

      {itemCount > 0 && (
        <Pressable
          onPress={() => router.push("/(tabs)/cart")}
          style={[
            styles.cartBar,
            {
              backgroundColor: colors.primary,
              bottom: (Platform.OS === "web" ? 34 : insets.bottom) + 60,
            },
          ]}
        >
          <View style={[styles.cartCount, { backgroundColor: "rgba(255,255,255,0.25)" }]}>
            <Text style={styles.cartCountText}>{itemCount}</Text>
          </View>
          <Text style={styles.cartBarText}>View Cart</Text>
          <Text style={styles.cartBarTotal}>₹{total}</Text>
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
  deliveryIn: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  address: { fontSize: 12, fontFamily: "Inter_400Regular" },
  profileBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", marginLeft: 10 },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 4 },
  section: { marginBottom: 20 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 12 },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 12 },
  categoryCard: { width: 90, alignItems: "center", borderRadius: 12, padding: 10, marginRight: 10 },
  categoryImage: { width: 56, height: 56, borderRadius: 10 },
  categoryName: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center", marginTop: 6, lineHeight: 15 },
  offerHeader: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, marginBottom: 12, alignSelf: "flex-start" },
  offerTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  cartBar: { position: "absolute", left: 16, right: 16, borderRadius: 12, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  cartCount: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  cartCountText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  cartBarText: { flex: 1, color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  cartBarTotal: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
});
