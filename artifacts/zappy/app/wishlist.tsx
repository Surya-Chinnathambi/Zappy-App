import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EmptyState } from "@/components/EmptyState";
import { ProductCard } from "@/components/ProductCard";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useColors } from "@/hooks/useColors";

export default function WishlistScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { wishlist, count } = useWishlist();
  const { addToCart } = useCart();

  const inStockItems = wishlist.filter((p) => p.inStock);

  const handleAddAll = () => {
    if (inStockItems.length === 0) {
      Alert.alert("All items out of stock", "None of your wishlisted items are currently in stock.");
      return;
    }
    inStockItems.forEach((product) => addToCart(product));
    Alert.alert(
      "Added to Cart! 🛒",
      `${inStockItems.length} item${inStockItems.length !== 1 ? "s" : ""} added to your cart.`,
      [{ text: "Go to Cart", onPress: () => router.push("/(tabs)/cart") }, { text: "OK" }]
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Wishlist</Text>
          {count > 0 && (
            <View style={[styles.countBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.countText}>{count}</Text>
            </View>
          )}
        </View>
        {count > 0 ? (
          <Pressable
            onPress={handleAddAll}
            style={[styles.addAllBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="shopping-cart" size={13} color="#fff" />
            <Text style={styles.addAllText}>Add All</Text>
          </Pressable>
        ) : (
          <View style={{ width: 80 }} />
        )}
      </View>

      {/* In-stock count banner */}
      {count > 0 && inStockItems.length < count && (
        <View style={[styles.oosNotice, { backgroundColor: "#FFF7ED", borderColor: "#FED7AA" }]}>
          <Feather name="alert-circle" size={13} color="#EA580C" />
          <Text style={[styles.oosNoticeText, { color: "#C2410C" }]}>
            {count - inStockItems.length} item{count - inStockItems.length !== 1 ? "s are" : " is"} currently out of stock
          </Text>
        </View>
      )}

      {wishlist.length === 0 ? (
        <EmptyState
          icon="heart"
          title="Your wishlist is empty"
          subtitle="Tap the heart icon on any product to save it here for later"
          action={{ label: "Browse Products", onPress: () => router.push("/(tabs)/search") }}
        />
      ) : (
        <FlatList
          data={wishlist}
          keyExtractor={(p) => p.id}
          numColumns={2}
          contentContainerStyle={{ padding: 16, paddingBottom: bottomPad + 24 }}
          columnWrapperStyle={{ gap: 12, marginBottom: 12 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={{ flex: 1, maxWidth: "50%" }}>
              <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  countBadge: { borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  countText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
  addAllBtn: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  addAllText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  oosNotice: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1 },
  oosNoticeText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
});
