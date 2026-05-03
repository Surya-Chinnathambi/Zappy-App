import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState, useMemo, useRef } from "react";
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
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { products, categories } = useData();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const suggestions = useMemo(() => {
    if (query.trim().length < 1) return [];
    const q = query.toLowerCase();
    const matchedProducts = products
      .filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 5)
      .map((p) => ({ type: "product" as const, id: p.id, label: p.name, sub: p.unit }));
    const matchedCats = categories
      .filter((c) => c.name.toLowerCase().includes(q))
      .slice(0, 2)
      .map((c) => ({ type: "category" as const, id: c.id, label: c.name, sub: "Category" }));
    return [...matchedCats, ...matchedProducts].slice(0, 7);
  }, [query, products, categories]);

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

  const handleQueryChange = (text: string) => {
    setQuery(text);
    setShowSuggestions(text.trim().length > 0);
  };

  const applySuggestion = (item: { type: "product" | "category"; id: string; label: string }) => {
    setShowSuggestions(false);
    if (item.type === "category") {
      setSelectedCategory(item.id);
      setQuery("");
    } else {
      setQuery(item.label);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        {/* Search bar on green background */}
        <SearchBar
          value={query}
          onChangeText={handleQueryChange}
          autoFocus={false}
          placeholder="Search vegetables, fruits, snacks..."
          onFocus={() => query.trim().length > 0 && setShowSuggestions(true)}
        />

        {/* Search suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <View style={[styles.suggestionsBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {suggestions.map((item, idx) => (
              <Pressable
                key={`${item.type}-${item.id}`}
                onPress={() => applySuggestion(item)}
                style={[
                  styles.suggestionRow,
                  { borderBottomColor: colors.border },
                  idx === suggestions.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <View style={[styles.suggestionIcon, { backgroundColor: item.type === "category" ? colors.primary + "15" : colors.muted }]}>
                  <Feather
                    name={item.type === "category" ? "grid" : "search"}
                    size={13}
                    color={item.type === "category" ? colors.primary : colors.mutedForeground}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.suggestionLabel, { color: colors.foreground }]}>{item.label}</Text>
                  <Text style={[styles.suggestionSub, { color: colors.mutedForeground }]}>{item.sub}</Text>
                </View>
                <Feather name="arrow-up-left" size={14} color={colors.mutedForeground} />
              </Pressable>
            ))}
            <Pressable
              onPress={() => setShowSuggestions(false)}
              style={[styles.suggestionDismiss, { borderTopColor: colors.border }]}
            >
              <Text style={[styles.suggestionDismissText, { color: colors.mutedForeground }]}>Show all results</Text>
            </Pressable>
          </View>
        )}

        {/* Category filter chips — white/translucent on green header */}
        {categories.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            <Pressable
              onPress={() => setSelectedCategory(null)}
              style={[styles.chip, { backgroundColor: !selectedCategory ? "#fff" : "rgba(255,255,255,0.18)", borderColor: !selectedCategory ? "#fff" : "rgba(255,255,255,0.35)" }]}
            >
              <Text style={[styles.chipText, { color: !selectedCategory ? "#0C831F" : "rgba(255,255,255,0.92)" }]}>All</Text>
            </Pressable>
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setSelectedCategory(active ? null : cat.id)}
                  style={[styles.chip, { backgroundColor: active ? "#fff" : "rgba(255,255,255,0.18)", borderColor: active ? "#fff" : "rgba(255,255,255,0.35)" }]}
                >
                  <Text style={[styles.chipText, { color: active ? "#0C831F" : "rgba(255,255,255,0.92)" }]}>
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
                style={[styles.chip, { backgroundColor: active ? "#fff" : "rgba(255,255,255,0.18)", borderColor: active ? "#fff" : "rgba(255,255,255,0.35)" }]}
              >
                <Text style={[styles.chipText, { color: active ? "#F97316" : "rgba(255,255,255,0.92)" }]}>{opt.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Sort + result count row */}
        <View style={styles.sortRow}>
          {(query.trim().length > 0 || selectedCategory) ? (
            <Text style={styles.resultCount}>
              {results.length} result{results.length !== 1 ? "s" : ""}
              {query.trim() ? ` for "${query}"` : ""}
            </Text>
          ) : (
            <Text style={styles.resultCount}>{results.length} products</Text>
          )}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Pressable
              onPress={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              style={[styles.sortBtn, { backgroundColor: "rgba(255,255,255,0.18)", borderColor: "rgba(255,255,255,0.35)", paddingHorizontal: 10 }]}
            >
              <Feather name={viewMode === "grid" ? "list" : "grid"} size={14} color="#fff" />
            </Pressable>
            <Pressable
              onPress={() => setShowSort(!showSort)}
              style={[styles.sortBtn, { backgroundColor: showSort ? "#fff" : "rgba(255,255,255,0.18)", borderColor: "rgba(255,255,255,0.35)" }]}
            >
              <Feather name={activeSort.icon as any} size={13} color={showSort ? "#0C831F" : "#fff"} />
              <Text style={[styles.sortBtnText, { color: showSort ? "#0C831F" : "#fff" }]}>{activeSort.label}</Text>
              <Feather name="chevron-down" size={13} color={showSort ? "#0C831F" : "rgba(255,255,255,0.8)"} />
            </Pressable>
          </View>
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
        <Pressable style={{ flex: 1 }} onPress={() => setShowSuggestions(false)}>
          <FlatList
            data={results}
            keyExtractor={(p) => p.id}
            key={viewMode}
            numColumns={viewMode === "grid" ? 2 : 1}
            contentContainerStyle={[
              viewMode === "grid" ? styles.grid : styles.listGrid,
              { paddingBottom: Platform.OS === "web" ? 34 + 50 : insets.bottom + 80 },
            ]}
            columnWrapperStyle={viewMode === "grid" ? styles.row : undefined}
            showsVerticalScrollIndicator={false}
            onScrollBeginDrag={() => setShowSuggestions(false)}
            renderItem={({ item }) => (
              viewMode === "list" ? (
                <View style={styles.listCard}>
                  <ProductCard product={item} onPress={() => { setShowSuggestions(false); router.push(`/product/${item.id}`); }} />
                </View>
              ) : (
                <View style={styles.cardWrap}>
                  <ProductCard product={item} onPress={() => { setShowSuggestions(false); router.push(`/product/${item.id}`); }} />
                </View>
              )
            )}
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
    zIndex: 10,
    backgroundColor: "#0C831F",
    ...(Platform.OS === "web" ? { boxShadow: "0 2px 12px rgba(12,131,31,0.25)" } as any : { elevation: 6 }),
  },
  suggestionsBox: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    marginTop: -4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  suggestionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  suggestionIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  suggestionLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  suggestionSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  suggestionDismiss: {
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  suggestionDismissText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  chipRow: { paddingVertical: 4, gap: 8 },
  chip: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 6 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  sortRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 4 },
  resultCount: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)" },
  sortBtn: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  sortBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  sortInline: { borderRadius: 12, borderWidth: 1, overflow: "hidden", marginBottom: 4 },
  sortOption: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  sortOptionText: { flex: 1, fontSize: 14 },
  grid: { padding: 16, gap: 12 },
  listGrid: { padding: 16, gap: 10 },
  row: { gap: 12, justifyContent: "flex-start" },
  cardWrap: { flex: 1, maxWidth: "50%" },
  listCard: { width: "100%" },
});
