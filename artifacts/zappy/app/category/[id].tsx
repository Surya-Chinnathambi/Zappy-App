import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EmptyState } from "@/components/EmptyState";
import { ProductCard } from "@/components/ProductCard";
import { categories, getProductsByCategory } from "@/data/products";
import { useColors } from "@/hooks/useColors";

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const category = categories.find((c) => c.id === id);
  const products = getProductsByCategory(id ?? "");
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {products.length === 0 ? (
        <EmptyState
          icon="box"
          title="No products"
          subtitle="No products found in this category"
          action={{ label: "Go Back", onPress: () => router.back() }}
        />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => p.id}
          numColumns={2}
          contentContainerStyle={{
            padding: 16,
            paddingBottom: bottomPad + 80,
          }}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            category ? (
              <View
                style={[
                  styles.catHeader,
                  { backgroundColor: category.color },
                ]}
              >
                <Text style={[styles.catName, { color: colors.foreground }]}>
                  {category.name}
                </Text>
                <Text style={[styles.catCount, { color: colors.mutedForeground }]}>
                  {products.length} products
                </Text>
              </View>
            ) : null
          }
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
  catHeader: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  catName: { fontSize: 20, fontFamily: "Inter_700Bold" },
  catCount: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  row: {
    gap: 12,
    marginBottom: 12,
    justifyContent: "flex-start",
  },
  cardWrap: {
    flex: 1,
    maxWidth: "50%",
  },
});
