import { router } from "expo-router";
import React, { useState } from "react";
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
import { SearchBar } from "@/components/SearchBar";
import { products, searchProducts } from "@/data/products";
import { useColors } from "@/hooks/useColors";

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const results = query.trim() ? searchProducts(query) : products;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 12,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <SearchBar
          value={query}
          onChangeText={setQuery}
          autoFocus={false}
          placeholder="Search vegetables, fruits, snacks..."
        />
        {query.trim().length > 0 && (
          <Text style={[styles.resultCount, { color: colors.mutedForeground }]}>
            {results.length} result{results.length !== 1 ? "s" : ""} for "{query}"
          </Text>
        )}
      </View>

      {results.length === 0 ? (
        <EmptyState
          icon="search"
          title="No results found"
          subtitle={`We couldn't find anything for "${query}". Try a different search.`}
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(p) => p.id}
          numColumns={2}
          contentContainerStyle={[
            styles.grid,
            { paddingBottom: Platform.OS === "web" ? 34 + 50 : insets.bottom + 80 },
          ]}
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
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  resultCount: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    paddingTop: 4,
  },
  grid: {
    padding: 16,
    gap: 12,
  },
  row: {
    gap: 12,
    justifyContent: "flex-start",
  },
  cardWrap: {
    flex: 1,
    maxWidth: "50%",
  },
});
