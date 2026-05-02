import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState, useMemo } from "react";
import {
  FlatList,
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
import { SearchBar } from "@/components/SearchBar";
import { useData, searchProducts } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

type SortKey = "relevance" | "price_asc" | "price_desc" | "discount";
type BudgetKey = "all" | "under50" | "50to200" | "above200";
const BUDGET_OPTIONS: { key: BudgetKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "under50", label: "Under ₹50" },
  { key: "50to200", label: "₹50–₹200" },
  { key: "above200", label: "Above ₹200" },
];

const SORT_OPTIONS: { key: SortKey; label: string; icon: string }[] = [
  { key: "relevance", label: "Relevance", icon: "trending-up" },
  { key: "price_asc", label: "Price: Low", icon: "arrow-up" },
  { key: "price_desc", label: "Price: High", icon: "arrow-down" },
  { key: "discount", label: "% Discount", icon: "tag" },
];

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("relevance");
  const [showSort, setShowSort] = useState(false);
  const [budgetKey, setBudgetKey] = useState<BudgetKey>("all");
  const { products, categories } = useData();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const results = useMemo(() => {
    let list = query.trim() ? searchProducts(products, query) : products;
    if (selectedCategory) list = list.filter((p) => p.categoryId === selectedCategory);
    if (budgetKey === "under50") list = list.filter((p) => p.price < 50);
    else if (budgetKey === "50to200") list = list.filter((p) => p.price >= 50 && p.price <= 200);
    else if (budgetKey === "above200") list = list.filter((p) => p.price > 200);
    switch (sortKey) {
      case "price_asc":
        return [...list].sort((a, b) => a.price - b.price);
      case "price_desc":
        return [...list].sort((a, b) => b.price - a.price);
      case "discount":
        return [...list].sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp);
      default:
        return list;
    }
  }, [query, products, selectedCategory, sortKey, budgetKey]);

  const activeSort = SORT_OPTIONS.find((s) => s.key === sortKey)!;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <SearchBar value={query} onChangeText={setQuery} autoFocus={false} placeholder="Search vegetables, fruits, snacks..." />

        {/* Category filter chips */}
        {categories.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            <Pressable
              onPress={() => setSelectedCategory(null)}
              style={[
                styles.chip,
                {
                  backgroundColor: !selectedCategory ? colors.primary : colors.muted,
                  borderColor: !selectedCategory ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: !selectedCategory ? "#fff" : colors.mutedForeground }]}>All</Text>
            </Pressable>
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setSelectedCategory(active ? null : cat.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.muted,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipText, { color: active ? "#fff" : colors.mutedForeground }]}>
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Budget filter chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {BUDGET_OPTIONS.map((opt) => {
            const active = budgetKey === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setBudgetKey(opt.key)}
                style={[styles.chip, { backgroundColor: active ? "#F97316" : colors.muted, borderColor: active ? "#F97316" : colors.border }]}
              >
                <Text style={[styles.chipText, { color: active ? "#fff" : colors.mutedForeground }]}>{opt.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Sort + result count row */}
        <View style={styles.sortRow}>
          {(query.trim().length > 0 || selectedCategory) ? (
            <Text style={[styles.resultCount, { color: colors.mutedForeground }]}>
              {results.length} result{results.length !== 1 ? "s" : ""}
              {query.trim() ? ` for "${query}"` : ""}
            </Text>
          ) : (
            <Text style={[styles.resultCount, { color: colors.mutedForeground }]}>
              {results.length} products
            </Text>
          )}
          <Pressable
            onPress={() => setShowSort(!showSort)}
            style={[styles.sortBtn, { backgroundColor: showSort ? colors.primary : colors.muted, borderColor: colors.border }]}
          >
            <Feather name={activeSort.icon as any} size={13} color={showSort ? "#fff" : colors.foreground} />
            <Text style={[styles.sortBtnText, { color: showSort ? "#fff" : colors.foreground }]}>{activeSort.label}</Text>
            <Feather name="chevron-down" size={13} color={showSort ? "#fff" : colors.mutedForeground} />
          </Pressable>
        </View>

        {/* Sort options (inline) */}
        {showSort && (
          <View style={[styles.sortInline, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            {SORT_OPTIONS.map((opt, idx) => (
              <Pressable
                key={opt.key}
                onPress={() => { setSortKey(opt.key); setShowSort(false); }}
                style={[
                  styles.sortOption,
                  { borderBottomColor: colors.border },
                  idx === SORT_OPTIONS.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <Feather name={opt.icon as any} size={15} color={sortKey === opt.key ? colors.primary : colors.mutedForeground} />
                <Text style={[styles.sortOptionText, { color: sortKey === opt.key ? colors.primary : colors.foreground, fontFamily: sortKey === opt.key ? "Inter_700Bold" : "Inter_400Regular" }]}>
                  {opt.label}
                </Text>
                {sortKey === opt.key && <Feather name="check" size={15} color={colors.primary} />}
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {results.length === 0 ? (
        <EmptyState
          icon="search"
          title="No results found"
          subtitle={`We couldn't find anything${query.trim() ? ` for "${query}"` : " in this category"}. Try a different search.`}
          action={selectedCategory ? { label: "Clear Filter", onPress: () => setSelectedCategory(null) } : undefined}
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(p) => p.id}
          numColumns={2}
          contentContainerStyle={[styles.grid, { paddingBottom: Platform.OS === "web" ? 34 + 50 : insets.bottom + 80 }]}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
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
  header: { paddingHorizontal: 16, paddingBottom: 8, borderBottomWidth: 1, gap: 8 },
  chipRow: { paddingVertical: 4, gap: 8 },
  chip: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 6 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  sortRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 4 },
  resultCount: { fontSize: 12, fontFamily: "Inter_400Regular" },
  sortBtn: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  sortBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  sortInline: { borderRadius: 12, borderWidth: 1, overflow: "hidden", marginBottom: 4 },
  sortOption: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  sortOptionText: { flex: 1, fontSize: 14 },
  grid: { padding: 16, gap: 12 },
  row: { gap: 12, justifyContent: "flex-start" },
  cardWrap: { flex: 1, maxWidth: "50%" },
});
