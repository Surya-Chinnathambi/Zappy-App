import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 32;

const ADS = [
  {
    id: "1",
    title: "Get 20% OFF",
    subtitle: "Use code ZAPPY20 on your first order",
    cta: "Shop Now",
    bg: ["#0C831F", "#0A6B1A"],
    accentBg: "rgba(255,255,255,0.12)",
    emoji: "🛒",
    tag: "LIMITED OFFER",
    route: "/(tabs)/cart" as const,
  },
  {
    id: "2",
    title: "Free Delivery",
    subtitle: "Use code FREEDEL — Zero delivery fee on any order",
    cta: "Order Now",
    bg: ["#7C3AED", "#5B21B6"],
    accentBg: "rgba(255,255,255,0.12)",
    emoji: "🚀",
    tag: "TODAY ONLY",
    route: "/(tabs)/search" as const,
  },
  {
    id: "3",
    title: "Fresh Fruits & Veggies",
    subtitle: "Farm-fresh produce delivered in 10 minutes",
    cta: "Explore",
    bg: ["#EA580C", "#C2410C"],
    accentBg: "rgba(255,255,255,0.12)",
    emoji: "🥦",
    tag: "DAILY FRESH",
    route: "/(tabs)/search" as const,
  },
  {
    id: "4",
    title: "Save ₹50",
    subtitle: "Use code FLAT50 — Flat ₹50 off on orders above ₹299",
    cta: "Grab Deal",
    bg: ["#0369A1", "#0284C7"],
    accentBg: "rgba(255,255,255,0.12)",
    emoji: "💰",
    tag: "MEGA DEAL",
    route: "/offers" as const,
  },
];

export function AdsCarousel() {
  const [activeIdx, setActiveIdx] = useState(0);
  const flatRef = useRef<FlatList>(null);
  const autoScrollRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    autoScrollRef.current = setInterval(() => {
      setActiveIdx((prev) => {
        const next = (prev + 1) % ADS.length;
        flatRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 3500);
    return () => clearInterval(autoScrollRef.current);
  }, []);

  return (
    <View style={styles.root}>
      <View style={styles.labelRow}>
        <Feather name="volume-2" size={13} color="#999" />
        <Text style={styles.adLabel}>SPONSORED · OFFERS</Text>
      </View>
      <FlatList
        ref={flatRef}
        data={ADS}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(a) => a.id}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH);
          setActiveIdx(idx);
        }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(item.route)}
            style={[styles.adCard, { backgroundColor: item.bg[0] }]}
          >
            <View style={[styles.accent, { backgroundColor: item.accentBg }]} />
            <View style={styles.adContent}>
              <View style={styles.tagRow}>
                <View style={styles.adTagBadge}>
                  <Text style={styles.adTagText}>{item.tag}</Text>
                </View>
              </View>
              <Text style={styles.adEmoji}>{item.emoji}</Text>
              <Text style={styles.adTitle}>{item.title}</Text>
              <Text style={styles.adSubtitle} numberOfLines={2}>{item.subtitle}</Text>
              <View style={styles.ctaBtn}>
                <Text style={[styles.ctaText, { color: item.bg[0] }]}>{item.cta}</Text>
                <Feather name="arrow-right" size={13} color={item.bg[0]} />
              </View>
            </View>
            <View style={styles.adDecoRight}>
              <Text style={styles.adDecoEmoji}>{item.emoji}</Text>
            </View>
          </Pressable>
        )}
      />
      <View style={styles.dots}>
        {ADS.map((_, i) => (
          <Pressable key={i} onPress={() => { flatRef.current?.scrollToIndex({ index: i, animated: true }); setActiveIdx(i); }}>
            <Animated.View style={[styles.dot, i === activeIdx && styles.dotActive]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { marginBottom: 4 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 6 },
  adLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#aaa", letterSpacing: 0.6 },
  adCard: { width: CARD_WIDTH, borderRadius: 16, height: 140, overflow: "hidden", flexDirection: "row", alignItems: "center", padding: 18, gap: 8 },
  accent: { position: "absolute", width: 160, height: 160, borderRadius: 80, top: -40, right: -30 },
  adContent: { flex: 1 },
  tagRow: { marginBottom: 6 },
  adTagBadge: { backgroundColor: "rgba(255,255,255,0.22)", borderRadius: 4, paddingHorizontal: 7, paddingVertical: 2, alignSelf: "flex-start" },
  adTagText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 0.8 },
  adEmoji: { fontSize: 22, marginBottom: 4 },
  adTitle: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 24 },
  adSubtitle: { color: "rgba(255,255,255,0.8)", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 3, lineHeight: 16 },
  ctaBtn: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8, backgroundColor: "#fff", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, alignSelf: "flex-start" },
  ctaText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  adDecoRight: { position: "absolute", right: 16, top: "50%", opacity: 0.18 },
  adDecoEmoji: { fontSize: 72 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 5, marginTop: 10 },
  dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#ddd" },
  dotActive: { width: 16, backgroundColor: "#0C831F" },
});
