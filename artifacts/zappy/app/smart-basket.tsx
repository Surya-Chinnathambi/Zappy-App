import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Animated,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCart } from "@/context/CartContext";
import { useData, AppProduct } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

const PRIMARY = "#0C831F";

interface BasketTemplate {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  desc: string;
  bg: string;
  accent: string;
  keywords: string[];
  maxItems: number;
}

const BASKET_TEMPLATES: BasketTemplate[] = [
  {
    id: "breakfast",
    name: "Breakfast Essentials",
    emoji: "🌅",
    tagline: "Start your day right",
    desc: "Everything you need for a perfect morning — dairy, eggs, breads and more.",
    bg: "#FFF8E7",
    accent: "#D97706",
    keywords: ["dairy", "breakfast", "egg", "milk", "bread", "butter", "juice"],
    maxItems: 8,
  },
  {
    id: "fruits_veggies",
    name: "Fresh Farm Pack",
    emoji: "🥦",
    tagline: "Farm to your door",
    desc: "Hand-picked fresh fruits and vegetables for a healthy, balanced week.",
    bg: "#F0FDF4",
    accent: "#16A34A",
    keywords: ["fruit", "veg", "fresh", "organic", "salad", "greens"],
    maxItems: 10,
  },
  {
    id: "snacks",
    name: "Snack Attack",
    emoji: "🍟",
    tagline: "For munch moments",
    desc: "Chips, crackers, drinks and all your favourite snacks stocked up.",
    bg: "#FFF1F2",
    accent: "#E11D48",
    keywords: ["snack", "chip", "drink", "beverage", "biscuit", "cracker", "namkeen"],
    maxItems: 8,
  },
  {
    id: "healthy",
    name: "Healthy Living",
    emoji: "🥗",
    tagline: "Nourish your body",
    desc: "Wholesome picks — oats, nuts, seeds, protein-rich foods and superfoods.",
    bg: "#F0F9FF",
    accent: "#0284C7",
    keywords: ["oat", "nut", "seed", "protein", "health", "super", "almond", "quinoa"],
    maxItems: 8,
  },
  {
    id: "family",
    name: "Family Staples",
    emoji: "👨‍👩‍👧‍👦",
    tagline: "Never run out",
    desc: "Rice, dal, oil, flour — your monthly kitchen essentials, all at once.",
    bg: "#FAF5FF",
    accent: "#7C3AED",
    keywords: ["rice", "dal", "oil", "flour", "atta", "sugar", "salt", "lentil", "staple"],
    maxItems: 10,
  },
];

function matchProducts(products: AppProduct[], keywords: string[], max: number): AppProduct[] {
  const inStock = products.filter((p) => p.inStock);
  const scored = inStock.map((p) => {
    const haystack = `${p.name} ${p.unit}`.toLowerCase();
    const score = keywords.reduce((s, kw) => s + (haystack.includes(kw.toLowerCase()) ? 1 : 0), 0);
    return { product: p, score };
  });
  const matched = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
  if (matched.length >= 4) {
    return matched.slice(0, max).map((s) => s.product);
  }
  return inStock.slice(0, max);
}

function BasketCard({ template, products }: { template: BasketTemplate; products: AppProduct[] }) {
  const { addToCart } = useCart();
  const colors = useColors();
  const [added, setAdded] = useState(false);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const matched = useMemo(
    () => matchProducts(products, template.keywords, template.maxItems),
    [products, template]
  );

  const estimatedTotal = matched.reduce((s, p) => s + p.price, 0);

  const handleAddAll = () => {
    matched.forEach((p) => addToCart(p));
    setAdded(true);
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1.02, duration: 120, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <Animated.View style={[styles.basketCard, { transform: [{ scale: scaleAnim }] }]}>
      <View style={[styles.basketHeader, { backgroundColor: template.bg }]}>
        <View style={styles.basketHeaderLeft}>
          <Text style={styles.basketEmoji}>{template.emoji}</Text>
          <View>
            <Text style={[styles.basketTagline, { color: template.accent }]}>{template.tagline}</Text>
            <Text style={[styles.basketName, { color: colors.foreground }]}>{template.name}</Text>
            <Text style={[styles.basketDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
              {template.desc}
            </Text>
          </View>
        </View>
        <View style={[styles.itemCountBadge, { backgroundColor: template.accent + "20", borderColor: template.accent + "40" }]}>
          <Text style={[styles.itemCountText, { color: template.accent }]}>{matched.length} items</Text>
        </View>
      </View>

      {/* Product thumbnails */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbScroll} contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 10 }}>
        {matched.map((p) => (
          <Pressable key={p.id} onPress={() => router.push(`/product/${p.id}` as any)} style={styles.thumbWrap}>
            <Image source={{ uri: p.image }} style={styles.thumbImg} />
            <Text style={[styles.thumbName, { color: colors.foreground }]} numberOfLines={1}>{p.name}</Text>
            <Text style={[styles.thumbPrice, { color: template.accent }]}>₹{p.price}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.basketFooter, { borderTopColor: colors.border }]}>
        <View>
          <Text style={[styles.footerLabel, { color: colors.mutedForeground }]}>Est. total</Text>
          <Text style={[styles.footerTotal, { color: colors.foreground }]}>₹{estimatedTotal}</Text>
        </View>
        <Pressable
          onPress={handleAddAll}
          style={[
            styles.addAllBtn,
            { backgroundColor: added ? "#16A34A" : template.accent },
          ]}
        >
          <Feather name={added ? "check" : "shopping-cart"} size={15} color="#fff" />
          <Text style={styles.addAllText}>{added ? "Added to Cart!" : "Add All to Cart"}</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

export default function SmartBasketScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { products } = useData();
  const { itemCount } = useCart();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 10, backgroundColor: PRIMARY }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Smart Baskets</Text>
          <Text style={styles.headerSub}>Curated grocery packs · One-tap add all</Text>
        </View>
        <Pressable onPress={() => router.push("/(tabs)/cart")} style={styles.cartBtn}>
          <Feather name="shopping-cart" size={20} color="#fff" />
          {itemCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{itemCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Info banner */}
      <View style={[styles.infoBanner, { backgroundColor: "#E8F5E9", borderColor: "#A5D6A7" }]}>
        <Feather name="info" size={14} color={PRIMARY} />
        <Text style={[styles.infoBannerText, { color: "#2E7D32" }]}>
          Products are matched to your basket theme. Tap any item to view details.
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 20 }}>
        {BASKET_TEMPLATES.map((template) => (
          <BasketCard key={template.id} template={template} products={products} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  headerSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.8)",
    marginTop: 1,
  },
  cartBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#F8BE03",
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    color: "#1A2C0A",
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    margin: 16,
    marginBottom: 0,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
  basketCard: {
    borderRadius: 16,
    backgroundColor: "#fff",
    overflow: "hidden",
    ...(Platform.OS === "web"
      ? { boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }
      : { elevation: 3, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }),
  },
  basketHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    padding: 16,
    gap: 12,
  },
  basketHeaderLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    flex: 1,
  },
  basketEmoji: {
    fontSize: 36,
    lineHeight: 42,
  },
  basketTagline: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  basketName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  basketDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
  itemCountBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  itemCountText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  thumbScroll: {
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  thumbWrap: {
    alignItems: "center",
    width: 72,
    gap: 4,
  },
  thumbImg: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: "#F5F5F5",
  },
  thumbName: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    width: 72,
  },
  thumbPrice: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  basketFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  footerLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  footerTotal: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  addAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addAllText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
