import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { apiRequest } from "@/lib/api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 32;

export interface Ad {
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
  template?: "gradient" | "image-hero" | "split" | "dark";
}

const FALLBACK_BANNER_ADS: Ad[] = [
  {
    id: 1,
    title: "Get 20% OFF",
    subtitle: "Use code ZAPPY20 on your first order",
    cta: "Shop Now →",
    bgColor: "#0C831F",
    accentColor: "#065F10",
    emoji: "🛒",
    type: "banner",
    link: "/(tabs)/search",
    tag: "LIMITED OFFER",
    active: true,
    sortOrder: 0,
    template: "gradient",
    imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80",
  },
  {
    id: 2,
    title: "Free Delivery",
    subtitle: "Zero delivery fee with code FREEDEL",
    cta: "Order Now →",
    bgColor: "#7C3AED",
    accentColor: "#5B21B6",
    emoji: "🚀",
    type: "banner",
    link: "/(tabs)/search",
    tag: "TODAY ONLY",
    active: true,
    sortOrder: 1,
    template: "split",
    imageUrl: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&q=80",
  },
  {
    id: 3,
    title: "Fresh Fruits & Veggies",
    subtitle: "Farm-fresh produce in 10 minutes",
    cta: "Explore →",
    bgColor: "#0A3622",
    accentColor: "#065F10",
    emoji: "🥦",
    type: "banner",
    link: "/(tabs)/search",
    tag: "DAILY FRESH",
    active: true,
    sortOrder: 2,
    template: "image-hero",
    imageUrl: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&q=80",
  },
  {
    id: 4,
    title: "Save ₹50 Instantly",
    subtitle: "Flat ₹50 off on orders above ₹299",
    cta: "Grab Deal →",
    bgColor: "#1E1B4B",
    accentColor: "#312E81",
    emoji: "💰",
    type: "banner",
    link: "/offers",
    tag: "MEGA DEAL",
    active: true,
    sortOrder: 3,
    template: "dark",
    imageUrl: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80",
  },
];

const FALLBACK_TILE_ADS: Ad[] = [
  { id: 10, title: "Snack Time!", subtitle: "Munchies in 10 min", cta: "Order", bgColor: "#B45309", accentColor: "#92400E", emoji: "🍿", type: "tile", link: "/(tabs)/search", tag: "SNACK", active: true, sortOrder: 0, imageUrl: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300&q=80" },
  { id: 11, title: "Fresh Dairy", subtitle: "Every morning fresh", cta: "Subscribe", bgColor: "#1D4ED8", accentColor: "#1E40AF", emoji: "🥛", type: "tile", link: "/(tabs)/search", tag: "DAILY", active: true, sortOrder: 1, imageUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=300&q=80" },
  { id: 12, title: "Healthy Picks", subtitle: "Eat better today", cta: "Explore", bgColor: "#15803D", accentColor: "#166534", emoji: "🥗", type: "tile", link: "/(tabs)/search", tag: "HEALTHY", active: true, sortOrder: 2, imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&q=80" },
  { id: 13, title: "Family Pack", subtitle: "Bigger savings for all", cta: "View", bgColor: "#7C3AED", accentColor: "#6D28D9", emoji: "👨‍👩‍👧‍👦", type: "tile", link: "/(tabs)/search", tag: "FAMILY", active: true, sortOrder: 3, imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80" },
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

function handlePress(link: string) {
  try { router.push(link as any); } catch {}
}

/* ─── Template: gradient (default) ─── */
function GradientBanner({ ad }: { ad: Ad }) {
  return (
    <View style={[b.card, { width: CARD_WIDTH, backgroundColor: ad.bgColor }]}>
      {ad.imageUrl && (
        <Image
          source={{ uri: ad.imageUrl }}
          style={b.gradBgImage}
          resizeMode="cover"
          blurRadius={Platform.OS === "web" ? 0 : 3}
        />
      )}
      <View style={[b.overlay, { backgroundColor: ad.bgColor + "d0" }]} />
      <View style={b.gradContent}>
        {ad.tag ? <View style={b.tagBadge}><Text style={b.tagText}>{ad.tag}</Text></View> : null}
        <Text style={b.gradTitle}>{ad.title}</Text>
        <Text style={b.gradSub} numberOfLines={2}>{ad.subtitle}</Text>
        <View style={b.ctaBtn}>
          <Text style={[b.ctaText, { color: ad.bgColor }]}>{ad.cta}</Text>
        </View>
      </View>
      <Text style={b.decoEmoji}>{ad.emoji}</Text>
    </View>
  );
}

/* ─── Template: image-hero (full bleed photo + overlay) ─── */
function ImageHeroBanner({ ad }: { ad: Ad }) {
  return (
    <View style={[b.card, { width: CARD_WIDTH, backgroundColor: "#111" }]}>
      {ad.imageUrl ? (
        <Image source={{ uri: ad.imageUrl }} style={b.heroImg} resizeMode="cover" />
      ) : null}
      <View style={b.heroOverlay} />
      <View style={b.heroContent}>
        {ad.tag ? (
          <View style={[b.tagBadge, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Text style={b.tagText}>{ad.tag}</Text>
          </View>
        ) : null}
        <Text style={b.heroTitle}>{ad.title}</Text>
        <Text style={b.heroSub} numberOfLines={2}>{ad.subtitle}</Text>
        <View style={[b.ctaBtn, { backgroundColor: "rgba(255,255,255,0.92)" }]}>
          <Text style={[b.ctaText, { color: "#111" }]}>{ad.cta}</Text>
        </View>
      </View>
    </View>
  );
}

/* ─── Template: split (text left, image right) ─── */
function SplitBanner({ ad }: { ad: Ad }) {
  return (
    <View style={[b.card, { width: CARD_WIDTH, backgroundColor: ad.bgColor, flexDirection: "row" }]}>
      <View style={[b.splitOverlay, { backgroundColor: ad.accentColor + "99" }]} />
      <View style={b.splitLeft}>
        {ad.tag ? <View style={b.tagBadge}><Text style={b.tagText}>{ad.tag}</Text></View> : null}
        <Text style={b.splitTitle}>{ad.title}</Text>
        <Text style={b.splitSub} numberOfLines={3}>{ad.subtitle}</Text>
        <View style={b.ctaBtn}>
          <Text style={[b.ctaText, { color: ad.bgColor }]}>{ad.cta}</Text>
        </View>
      </View>
      <View style={b.splitRight}>
        {ad.imageUrl ? (
          <Image source={{ uri: ad.imageUrl }} style={b.splitImg} resizeMode="cover" />
        ) : (
          <Text style={{ fontSize: 64 }}>{ad.emoji}</Text>
        )}
      </View>
    </View>
  );
}

/* ─── Template: dark (dark premium card) ─── */
function DarkBanner({ ad }: { ad: Ad }) {
  return (
    <View style={[b.card, { width: CARD_WIDTH, backgroundColor: ad.bgColor }]}>
      {ad.imageUrl && (
        <Image source={{ uri: ad.imageUrl }} style={b.darkBgImage} resizeMode="cover" />
      )}
      <View style={[b.overlay, { backgroundColor: ad.bgColor + "c8" }]} />
      <View style={b.darkContent}>
        <View style={b.darkLeft}>
          {ad.tag ? (
            <View style={[b.tagBadge, { backgroundColor: "#F8BE03" }]}>
              <Text style={[b.tagText, { color: "#111" }]}>{ad.tag}</Text>
            </View>
          ) : null}
          <Text style={b.darkTitle}>{ad.title}</Text>
          <Text style={b.darkSub} numberOfLines={2}>{ad.subtitle}</Text>
          <View style={[b.ctaBtn, { backgroundColor: "#F8BE03" }]}>
            <Text style={[b.ctaText, { color: "#111" }]}>{ad.cta}</Text>
          </View>
        </View>
        <Text style={b.darkEmoji}>{ad.emoji}</Text>
      </View>
    </View>
  );
}

function BannerItem({ ad }: { ad: Ad }) {
  const template = ad.template ?? (ad.imageUrl ? "image-hero" : "gradient");
  return (
    <Pressable onPress={() => handlePress(ad.link)} activeOpacity={0.92}>
      {template === "image-hero" && <ImageHeroBanner ad={ad} />}
      {template === "split" && <SplitBanner ad={ad} />}
      {template === "dark" && <DarkBanner ad={ad} />}
      {template === "gradient" && <GradientBanner ad={ad} />}
    </Pressable>
  );
}

export function BannerAdsCarousel() {
  const ads = useFetchAds("banner");
  const [activeIdx, setActiveIdx] = useState(0);
  const flatRef = useRef<FlatList>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const autoScrollRef = useRef<ReturnType<typeof setInterval>>();

  const startProgress = () => {
    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 3500,
      useNativeDriver: false,
    }).start();
  };

  useEffect(() => {
    startProgress();
    if (ads.length <= 1) return;
    autoScrollRef.current = setInterval(() => {
      setActiveIdx((prev) => {
        const next = (prev + 1) % ads.length;
        flatRef.current?.scrollToIndex({ index: next, animated: true });
        startProgress();
        return next;
      });
    }, 3500);
    return () => clearInterval(autoScrollRef.current);
  }, [ads.length]);

  return (
    <View style={b.root}>
      <View style={b.labelRow}>
        <Feather name="volume-2" size={11} color="#bbb" />
        <Text style={b.adLabel}>SPONSORED · OFFERS</Text>
      </View>

      <FlatList
        ref={flatRef}
        data={ads}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(a) => String(a.id)}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH);
          setActiveIdx(idx);
          startProgress();
        }}
        renderItem={({ item }) => <BannerItem ad={item} />}
      />

      {/* Dots + progress */}
      <View style={b.dotsRow}>
        {ads.map((_, i) => (
          <Pressable
            key={i}
            onPress={() => {
              flatRef.current?.scrollToIndex({ index: i, animated: true });
              setActiveIdx(i);
              startProgress();
            }}
          >
            {i === activeIdx ? (
              <View style={b.dotActiveWrap}>
                <Animated.View
                  style={[
                    b.dotActiveFill,
                    { width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) },
                  ]}
                />
              </View>
            ) : (
              <View style={b.dot} />
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/* ─── Tile Ad ─── */
export function TileAdsRow() {
  const ads = useFetchAds("tile");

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
          style={t.card}
          activeOpacity={0.88}
        >
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={t.bgImg} />
          ) : null}
          <View style={[t.overlay, { backgroundColor: item.bgColor + "cc" }]} />
          {item.tag ? (
            <View style={t.tag}>
              <Text style={t.tagText}>{item.tag}</Text>
            </View>
          ) : null}
          <View style={t.content}>
            {!item.imageUrl && <Text style={t.emoji}>{item.emoji}</Text>}
            <Text style={t.title} numberOfLines={1}>{item.title}</Text>
            <Text style={t.sub} numberOfLines={2}>{item.subtitle}</Text>
            <View style={[t.ctaBtn, { backgroundColor: "rgba(255,255,255,0.95)" }]}>
              <Text style={[t.ctaText, { color: item.bgColor }]}>{item.cta}</Text>
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}

/* ─────────────── Styles ─────────────── */

const b = StyleSheet.create({
  root: { marginBottom: 4 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 8 },
  adLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#bbb", letterSpacing: 0.8 },

  card: {
    height: 160,
    borderRadius: 18,
    overflow: "hidden",
    marginRight: 0,
    ...(Platform.OS === "web"
      ? { boxShadow: "0 4px 20px rgba(0,0,0,0.12)" }
      : { elevation: 5, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } }),
  },
  overlay: { ...StyleSheet.absoluteFillObject },

  /* shared */
  tagBadge: { backgroundColor: "rgba(255,255,255,0.22)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start", marginBottom: 8 },
  tagText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  ctaBtn: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 10, backgroundColor: "#fff", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, alignSelf: "flex-start" },
  ctaText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  decoEmoji: { position: "absolute", right: 10, bottom: 12, fontSize: 80, opacity: 0.12 },

  /* gradient */
  gradBgImage: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  gradContent: { flex: 1, padding: 18, justifyContent: "center" },
  gradTitle: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", lineHeight: 26 },
  gradSub: { color: "rgba(255,255,255,0.85)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4, lineHeight: 17 },

  /* image-hero */
  heroImg: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.52)" },
  heroContent: { flex: 1, padding: 18, justifyContent: "flex-end" },
  heroTitle: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", lineHeight: 26 },
  heroSub: { color: "rgba(255,255,255,0.85)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4, lineHeight: 17 },

  /* split */
  splitOverlay: { ...StyleSheet.absoluteFillObject },
  splitLeft: { flex: 1, padding: 18, justifyContent: "center" },
  splitTitle: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 24 },
  splitSub: { color: "rgba(255,255,255,0.85)", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 4, lineHeight: 16 },
  splitRight: { width: 130, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  splitImg: { width: 130, height: "100%" },

  /* dark */
  darkBgImage: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  darkContent: { flex: 1, padding: 18, flexDirection: "row", alignItems: "center" },
  darkLeft: { flex: 1 },
  darkTitle: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 24 },
  darkSub: { color: "rgba(255,255,255,0.75)", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 4, lineHeight: 16 },
  darkEmoji: { fontSize: 60, opacity: 0.35 },

  /* dots */
  dotsRow: { flexDirection: "row", justifyContent: "center", gap: 5, marginTop: 12, alignItems: "center" },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#ddd" },
  dotActiveWrap: { width: 32, height: 6, borderRadius: 3, backgroundColor: "#ddd", overflow: "hidden" },
  dotActiveFill: { height: 6, backgroundColor: "#0C831F", borderRadius: 3 },
});

const t = StyleSheet.create({
  card: {
    width: 148,
    height: 140,
    borderRadius: 16,
    overflow: "hidden",
    ...(Platform.OS === "web"
      ? { boxShadow: "0 3px 12px rgba(0,0,0,0.12)" }
      : { elevation: 4, shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }),
  },
  bgImg: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  overlay: { ...StyleSheet.absoluteFillObject },
  tag: { position: "absolute", top: 10, left: 10, backgroundColor: "rgba(255,255,255,0.22)", borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { color: "#fff", fontSize: 8, fontFamily: "Inter_700Bold", letterSpacing: 0.8 },
  content: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 12 },
  emoji: { fontSize: 28, marginBottom: 4 },
  title: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold", lineHeight: 18 },
  sub: { color: "rgba(255,255,255,0.8)", fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 2, lineHeight: 14 },
  ctaBtn: { borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5, alignSelf: "flex-start", marginTop: 7 },
  ctaText: { fontSize: 11, fontFamily: "Inter_700Bold" },
});
