import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState, useMemo } from "react";
import {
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
import { EmptyState } from "@/components/EmptyState";
import { ProductCard } from "@/components/ProductCard";
import { useData, getProductsByCategory } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

type SortKey = "default" | "price_asc" | "price_desc" | "discount";
const SORT_OPTIONS: { key: SortKey; label: string; icon: string }[] = [
  { key: "default", label: "Default", icon: "list" },
  { key: "price_asc", label: "Price ↑", icon: "arrow-up" },
  { key: "price_desc", label: "Price ↓", icon: "arrow-down" },
  { key: "discount", label: "Discount", icon: "tag" },
];

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { products, categories } = useData();
  const category = categories.find((c) => c.id === id);
  const rawProducts = getProductsByCategory(products, id ?? "");
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const [sortKey, setSortKey] = useState<SortKey>("default");
  const [showInStock, setShowInStock] = useState(false);

  const catProducts = useMemo(() => {
    let list = showInStock ? rawProducts.filter((p) => p.inStock) : rawProducts;
    switch (sortKey) {
      case "price_asc": return [...list].sort((a, b) => a.price - b.price);
      case "price_desc": return [...list].sort((a, b) => b.price - a.price);
      case "discount": return [...list].sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp);
      default: return list;
    }
  }, [rawProducts, sortKey, showInStock]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, {
        paddingTop: topPad + 12,
        backgroundColor: category ? category.color + "30" : colors.card,
        borderBottomColor: colors.border,
      }]}>
        <View style={styles.headerTop}>
          <Pressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: "rgba(255,255,255,0.9)" }]}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerCenter}>
            {category?.image && (
              <Image source={category.image} style={styles.categoryHeaderImg} />
            )}
            <View>
              <Text style={[styles.catName, { color: colors.foreground }]}>
                {category?.name ?? "Category"}
              </Text>
              <Text style={[styles.catCount, { color: colors.mutedForeground }]}>
                {catProducts.length} of {rawProducts.length} product{rawProducts.length !== 1 ? "s" : ""}
              </Text>
            </View>
          </View>
        </View>

        {/* Sort + In-stock filter bar */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterBar}>
          <Pressable
            onPress={() => setShowInStock(!showInStock)}
            style={[styles.filterChip, { borderColor: showInStock ? colors.primary : colors.border, backgroundColor: showInStock ? colors.primary + "15" : "rgba(255,255,255,0.7)" }]}
          >
            <Feather name="check-circle" size={13} color={showInStock ? colors.primary : colors.mutedForeground} />
            <Text style={[styles.filterChipText, { color: showInStock ? colors.primary : colors.foreground, fontFamily: showInStock ? "Inter_700Bold" : "Inter_500Medium" }]}>
              In Stock
            </Text>
          </Pressable>
          {SORT_OPTIONS.map((opt) => {
            const active = sortKey === opt.key;
            return (
              <Pressable key={opt.key} onPress={() => setSortKey(opt.key)}
                style={[styles.filterChip, { borderColor: active ? colors.primary : colors.border, backgroundColor: active ? colors.primary : "rgba(255,255,255,0.7)" }]}>
                <Feather name={opt.icon as any} size={13} color={active ? "#fff" : colors.mutedForeground} />
                <Text style={[styles.filterChipText, { color: active ? "#fff" : colors.foreground, fontFamily: active ? "Inter_700Bold" : "Inter_500Medium" }]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {catProducts.length === 0 ? (
        <EmptyState
          icon="box"
          title="No products"
          subtitle={showInStock ? "No in-stock products in this category" : "No products found in this category"}
          action={{ label: showInStock ? "Show All" : "Go Back", onPress: showInStock ? () => setShowInStock(false) : () => router.back() }}
        />
      ) : (
        <FlatList
          data={catProducts}
          keyExtractor={(p) => p.id}
          numColumns={2}
          contentContainerStyle={{ padding: 16, paddingBottom: bottomPad + 80 }}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
              <ProductCard
                product={item}
                onPress={() => router.push(`/product/${item.id}`)}
              />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  categoryHeaderImg: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  catName: { fontSize: 20, fontFamily: "Inter_700Bold" },
  catCount: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  filterBar: { gap: 8, paddingBottom: 4 },
  filterChip: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 20, borderWidth: 1.5, paddingHorizontal: 12, paddingVertical: 7 },
  filterChipText: { fontSize: 12 },
  row: { gap: 12, marginBottom: 12, justifyContent: "flex-start" },
  cardWrap: { flex: 1, maxWidth: "50%" },
});
