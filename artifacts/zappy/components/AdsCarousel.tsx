import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { apiRequest } from "@/lib/api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 32;

interface Ad {
  id: number;
  title: string;
  subtitle: string;
  cta: string;
  imageUrl?: string;
  bgColor: string;
  accentColor: string;
  emoji: string;
  type: string;
  link: string;
  tag: string;
  active: boolean;
  sortOrder: number;
}

const FALLBACK_BANNER_ADS: Ad[] = [
  { id: 1, title: "Get 20% OFF", subtitle: "Use code ZAPPY20 on your first order", cta: "Shop Now", bgColor: "#0C831F", accentColor: "#0A6B1A", emoji: "🛒", type: "banner", link: "/(tabs)/search", tag: "LIMITED OFFER", active: true, sortOrder: 0 },
  { id: 2, title: "Free Delivery", subtitle: "Use code FREEDEL — Zero delivery fee on any order", cta: "Order Now", bgColor: "#7C3AED", accentColor: "#5B21B6", emoji: "🚀", type: "banner", link: "/(tabs)/search", tag: "TODAY ONLY", active: true, sortOrder: 1 },
  { id: 3, title: "Fresh Fruits & Veggies", subtitle: "Farm-fresh produce delivered in 10 minutes", cta: "Explore", bgColor: "#EA580C", accentColor: "#C2410C", emoji: "🥦", type: "banner", link: "/(tabs)/search", tag: "DAILY FRESH", active: true, sortOrder: 2 },
  { id: 4, title: "Save ₹50", subtitle: "Use code FLAT50 — Flat ₹50 off on orders above ₹299", cta: "Grab Deal", bgColor: "#0369A1", accentColor: "#0284C7", emoji: "💰", type: "banner", link: "/offers", tag: "MEGA DEAL", active: true, sortOrder: 3 },
];

const FALLBACK_TILE_ADS: Ad[] = [
  { id: 10, title: "Snack Time!", subtitle: "Munchies in 10 min", cta: "Order", bgColor: "#B45309", accentColor: "#92400E", emoji: "🍿", type: "tile", link: "/(tabs)/search", tag: "SNACK DEAL", active: true, sortOrder: 0 },
  { id: 11, title: "Fresh Dairy", subtitle: "Every morning", cta: "Subscribe", bgColor: "#1D4ED8", accentColor: "#1E40AF", emoji: "🥛", type: "tile", link: "/(tabs)/search", tag: "DAILY", active: true, sortOrder: 1 },
  { id: 12, title: "Healthy Picks", subtitle: "Eat better today", cta: "Explore", bgColor: "#15803D", accentColor: "#166534", emoji: "🥗", type: "tile", link: "/(tabs)/search", tag: "HEALTHY", active: true, sortOrder: 2 },
  { id: 13, title: "Family Pack", subtitle: "Bigger savings", cta: "View", bgColor: "#7C3AED", accentColor: "#6D28D9", emoji: "👨‍👩‍👧‍👦", type: "tile", link: "/(tabs)/search", tag: "FAMILY", active: true, sortOrder: 3 },
];

function useFetchAds(type: "banner" | "tile") {
  const [ads, setAds] = useState<Ad[]>(type === "banner" ? FALLBACK_BANNER_ADS : FALLBACK_TILE_ADS);
  useEffect(() => {
    apiRequest<Ad[]>("GET", `/ads?type=${type}`).then((data) => {
      if (data && data.length > 0) setAds(data);
    }).catch(() => {});
  }, [type]);
  return ads;
}

export function BannerAdsCarousel() {
  const ads = useFetchAds("banner");
  const [activeIdx, setActiveIdx] = useState(0);
  const flatRef = useRef<FlatList>(null);
  const autoScrollRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    if (ads.length <= 1) return;
    autoScrollRef.current = setInterval(() => {
      setActiveIdx((prev) => {
        const next = (prev + 1) % ads.length;
        flatRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 3500);
    return () => clearInterval(autoScrollRef.current);
  }, [ads.length]);

  const handlePress = (link: string) => {
    try { router.push(link as any); } catch {}
  };

  return (
    <View style={styles.root}>
      <View style={styles.labelRow}>
        <Feather name="volume-2" size={12} color="#aaa" />
        <Text style={styles.adLabel}>SPONSORED · OFFERS</Text>
      </View>
      <FlatList
        ref={flatRef}
        data={ads}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(a) => String(a.id)}
        onMomentumScrollEnd={(e) => {
          setActiveIdx(Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH));
        }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => handlePress(item.link)}
            style={[styles.bannerCard, { width: CARD_WIDTH, backgroundColor: item.bgColor }]}
          >
            <View style={[styles.accent, { backgroundColor: "rgba(255,255,255,0.10)" }]} />
            <View style={styles.bannerContent}>
              {item.tag ? (
                <View style={styles.tagBadge}>
                  <Text style={styles.tagText}>{item.tag}</Text>
                </View>
              ) : null}
              <Text style={styles.bannerEmoji}>{item.emoji}</Text>
              <Text style={styles.bannerTitle}>{item.title}</Text>
              <Text style={styles.bannerSubtitle} numberOfLines={2}>{item.subtitle}</Text>
              <View style={styles.ctaBtn}>
                <Text style={[styles.ctaText, { color: item.bgColor }]}>{item.cta}</Text>
                <Feather name="arrow-right" size={12} color={item.bgColor} />
              </View>
            </View>
            <Text style={styles.decoEmoji}>{item.emoji}</Text>
          </Pressable>
        )}
      />
      <View style={styles.dots}>
        {ads.map((_, i) => (
          <Pressable key={i} onPress={() => { flatRef.current?.scrollToIndex({ index: i, animated: true }); setActiveIdx(i); }}>
            <View style={[styles.dot, i === activeIdx && styles.dotActive]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function TileAdsRow() {
  const ads = useFetchAds("tile");
  const handlePress = (link: string) => {
    try { router.push(link as any); } catch {}
  };

  return (
    <FlatList
      data={ads}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(a) => String(a.id)}
      contentContainerStyle={{ gap: 10, paddingRight: 4 }}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => handlePress(item.link)}
          style={[styles.tileCard, { backgroundColor: item.bgColor }]}
        >
          <View style={[styles.tileAccent, { backgroundColor: "rgba(255,255,255,0.10)" }]} />
          {item.tag ? (
            <View style={styles.tileTag}>
              <Text style={styles.tileTagText}>{item.tag}</Text>
            </View>
          ) : null}
          <Text style={styles.tileEmoji}>{item.emoji}</Text>
          <Text style={styles.tileTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.tileSub} numberOfLines={2}>{item.subtitle}</Text>
          <View style={styles.tileCta}>
            <Text style={[styles.tileCtaText, { color: item.bgColor }]}>{item.cta}</Text>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  root: { marginBottom: 4 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 6 },
  adLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#aaa", letterSpacing: 0.6 },
  bannerCard: { borderRadius: 16, height: 140, overflow: "hidden", flexDirection: "row", alignItems: "center", padding: 18, gap: 8 },
  accent: { position: "absolute", width: 160, height: 160, borderRadius: 80, top: -40, right: -30 },
  bannerContent: { flex: 1 },
  tagBadge: { backgroundColor: "rgba(255,255,255,0.22)", borderRadius: 4, paddingHorizontal: 7, paddingVertical: 2, alignSelf: "flex-start", marginBottom: 6 },
  tagText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 0.8 },
  bannerEmoji: { fontSize: 22, marginBottom: 4 },
  bannerTitle: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 24 },
  bannerSubtitle: { color: "rgba(255,255,255,0.8)", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 3, lineHeight: 16 },
  ctaBtn: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8, backgroundColor: "#fff", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, alignSelf: "flex-start" },
  ctaText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  decoEmoji: { position: "absolute", right: 12, fontSize: 72, opacity: 0.14 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 5, marginTop: 10 },
  dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#ddd" },
  dotActive: { width: 16, backgroundColor: "#0C831F" },
  tileCard: { width: 148, height: 130, borderRadius: 16, padding: 12, overflow: "hidden", justifyContent: "flex-end" },
  tileAccent: { position: "absolute", width: 100, height: 100, borderRadius: 50, top: -20, right: -20 },
  tileTag: { backgroundColor: "rgba(255,255,255,0.20)", borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2, alignSelf: "flex-start", marginBottom: 4 },
  tileTagText: { color: "#fff", fontSize: 8, fontFamily: "Inter_700Bold", letterSpacing: 0.6 },
  tileEmoji: { fontSize: 28, marginBottom: 2 },
  tileTitle: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold", lineHeight: 18 },
  tileSub: { color: "rgba(255,255,255,0.75)", fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 2, lineHeight: 14 },
  tileCta: { backgroundColor: "#fff", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, alignSelf: "flex-start", marginTop: 6 },
  tileCtaText: { fontSize: 10, fontFamily: "Inter_700Bold" },
});
