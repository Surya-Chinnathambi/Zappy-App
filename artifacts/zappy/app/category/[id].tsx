import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EmptyState } from "@/components/EmptyState";
import { ProductCard } from "@/components/ProductCard";
import { useData, getProductsByCategory } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { products, categories } = useData();
  const category = categories.find((c) => c.id === id);
  const catProducts = getProductsByCategory(products, id ?? "");
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, {
        paddingTop: topPad + 12,
        backgroundColor: category ? category.color + "30" : colors.card,
        borderBottomColor: colors.border,
      }]}>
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
              {catProducts.length} product{catProducts.length !== 1 ? "s" : ""}
            </Text>
          </View>
        </View>
      </View>

      {catProducts.length === 0 ? (
        <EmptyState
          icon="box"
          title="No products"
          subtitle="No products found in this category"
          action={{ label: "Go Back", onPress: () => router.back() }}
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
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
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
  catName: { fontSize: 22, fontFamily: "Inter_700Bold" },
  catCount: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  row: { gap: 12, marginBottom: 12, justifyContent: "flex-start" },
  cardWrap: { flex: 1, maxWidth: "50%" },
});
