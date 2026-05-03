import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLoyalty, TIER_COLORS, Tier } from "@/context/LoyaltyContext";
import { useColors } from "@/hooks/useColors";

const PRIMARY = "#0C831F";

const TIER_ORDER: Tier[] = ["Bronze", "Silver", "Gold", "Platinum"];

const TIER_INFO: Record<Tier, { min: number; perks: string[] }> = {
  Bronze: {
    min: 0,
    perks: ["Earn 1 coin per ₹10 spent", "Access to member-only deals", "Birthday bonus coins"],
  },
  Silver: {
    min: 100,
    perks: [
      "All Bronze perks",
      "1.2x coins on every order",
      "Early access to flash sales",
      "Priority customer support",
    ],
  },
  Gold: {
    min: 500,
    perks: [
      "All Silver perks",
      "1.5x coins on every order",
      "Free delivery on orders above ₹199",
      "Exclusive Gold member offers",
    ],
  },
  Platinum: {
    min: 2000,
    perks: [
      "All Gold perks",
      "2x coins on every order",
      "Free delivery on all orders",
      "Dedicated Platinum support",
      "Early access to new products",
    ],
  },
};

export default function ZappyCoinsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { coins, tier, tierProgress, nextTierCoins, nextTierName, history } = useLoyalty();
  const tierColors = TIER_COLORS[tier];
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Hero header */}
      <View style={[styles.hero, { paddingTop: topPad + 10, backgroundColor: tierColors.text }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>

        <View style={styles.heroContent}>
          <Text style={styles.heroLabel}>Your Zappy Coins</Text>
          <View style={styles.heroCoinsRow}>
            <Text style={{ fontSize: 40 }}>🪙</Text>
            <Text style={styles.heroCoins}>{coins}</Text>
          </View>
          <View style={[styles.heroBadge, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Text style={styles.heroBadgeText}>{tier} Member</Text>
          </View>
          <Text style={styles.heroSubtitle}>Earn 1 coin for every ₹10 you spend</Text>
        </View>

        {/* Progress to next tier */}
        {tier !== "Platinum" && (
          <View style={styles.progressWrap}>
            <View style={styles.progressLabels}>
              <Text style={styles.progressFrom}>{tier}</Text>
              <Text style={styles.progressTo}>{nextTierName} at {nextTierCoins} coins</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.round(tierProgress * 100)}%` as any },
                ]}
              />
            </View>
            <Text style={styles.progressCaption}>
              {nextTierCoins - coins} more coins to unlock {nextTierName}
            </Text>
          </View>
        )}
        {tier === "Platinum" && (
          <View style={styles.platinumBadge}>
            <Feather name="star" size={14} color="#fff" />
            <Text style={styles.platinumText}>You've reached the highest tier! Enjoy all perks.</Text>
          </View>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 20 }}>
        {/* How to earn */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Feather name="zap" size={16} color={PRIMARY} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>How to Earn Coins</Text>
          </View>
          {[
            { icon: "shopping-bag", label: "Place an order", detail: "1 coin per ₹10 spent" },
            { icon: "user-plus", label: "Refer a friend", detail: "50 bonus coins" },
            { icon: "gift", label: "Birthday bonus", detail: "100 coins on your birthday" },
            { icon: "star", label: "Rate your order", detail: "5 coins per review" },
          ].map((item, i) => (
            <View key={i} style={[styles.earnRow, { borderTopColor: colors.border, borderTopWidth: i === 0 ? 0 : 1 }]}>
              <View style={[styles.earnIcon, { backgroundColor: PRIMARY + "15" }]}>
                <Feather name={item.icon as any} size={16} color={PRIMARY} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.earnLabel, { color: colors.foreground }]}>{item.label}</Text>
                <Text style={[styles.earnDetail, { color: PRIMARY }]}>{item.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Tier levels */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Feather name="award" size={16} color={PRIMARY} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Membership Tiers</Text>
          </View>
          {TIER_ORDER.map((t, i) => {
            const tc = TIER_COLORS[t];
            const info = TIER_INFO[t];
            const isActive = t === tier;
            return (
              <View
                key={t}
                style={[
                  styles.tierRow,
                  { borderTopColor: colors.border, borderTopWidth: i === 0 ? 0 : 1 },
                  isActive && { backgroundColor: tc.bg },
                ]}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <View style={[styles.tierBadge, { backgroundColor: tc.bg, borderColor: tc.border }]}>
                    <Text style={[styles.tierBadgeText, { color: tc.text }]}>{t}</Text>
                  </View>
                  <Text style={[styles.tierMin, { color: colors.mutedForeground }]}>
                    {info.min === 0 ? "Start here" : `${info.min}+ coins`}
                  </Text>
                  {isActive && (
                    <View style={[styles.activePill, { backgroundColor: tc.text }]}>
                      <Text style={styles.activePillText}>Current</Text>
                    </View>
                  )}
                </View>
                {info.perks.map((perk, pi) => (
                  <View key={pi} style={styles.perkRow}>
                    <Feather name="check" size={12} color={tc.text} />
                    <Text style={[styles.perkText, { color: colors.mutedForeground }]}>{perk}</Text>
                  </View>
                ))}
              </View>
            );
          })}
        </View>

        {/* History */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Feather name="clock" size={16} color={PRIMARY} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Coins History</Text>
          </View>
          {history.length === 0 ? (
            <View style={styles.emptyHistory}>
              <Text style={{ fontSize: 32, marginBottom: 8 }}>🪙</Text>
              <Text style={[styles.emptyHistoryText, { color: colors.mutedForeground }]}>
                No history yet. Place an order to earn your first coins!
              </Text>
            </View>
          ) : (
            history.slice(0, 20).map((entry, i) => (
              <View
                key={entry.id}
                style={[styles.historyRow, { borderTopColor: colors.border, borderTopWidth: i === 0 ? 0 : 1 }]}
              >
                <View style={[styles.historyIcon, {
                  backgroundColor: entry.type === "earn" ? "#F0FDF4" : "#FFF7ED",
                }]}>
                  <Feather
                    name={entry.type === "earn" ? "plus-circle" : "minus-circle"}
                    size={18}
                    color={entry.type === "earn" ? "#16A34A" : "#EA580C"}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.historyDesc, { color: colors.foreground }]}>{entry.desc}</Text>
                  <Text style={[styles.historyDate, { color: colors.mutedForeground }]}>{formatDate(entry.date)}</Text>
                </View>
                <Text style={[
                  styles.historyCoins,
                  { color: entry.type === "earn" ? "#16A34A" : "#EA580C" },
                ]}>
                  {entry.type === "earn" ? "+" : "-"}{entry.coins}
                </Text>
              </View>
            ))
          )}
        </View>

        {/* CTA */}
        <Pressable
          onPress={() => router.push("/(tabs)/search")}
          style={[styles.ctaBtn, { backgroundColor: PRIMARY }]}
        >
          <Feather name="shopping-bag" size={16} color="#fff" />
          <Text style={styles.ctaBtnText}>Shop & Earn More Coins</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  heroContent: { alignItems: "center", marginBottom: 20 },
  heroLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.8)", marginBottom: 6 },
  heroCoinsRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  heroCoins: { fontSize: 52, fontFamily: "Inter_700Bold", color: "#fff" },
  heroBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, marginBottom: 8 },
  heroBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#fff", textTransform: "uppercase", letterSpacing: 1 },
  heroSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.75)" },
  progressWrap: { backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 14, padding: 14 },
  progressLabels: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  progressFrom: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.8)" },
  progressTo: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)" },
  progressTrack: { height: 8, backgroundColor: "rgba(255,255,255,0.3)", borderRadius: 4, marginBottom: 6, overflow: "hidden" },
  progressFill: { height: 8, backgroundColor: "#fff", borderRadius: 4 },
  progressCaption: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)", textAlign: "center" },
  platinumBadge: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 12, padding: 12 },
  platinumText: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.9)" },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    ...(Platform.OS === "web"
      ? { boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }
      : { elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } }),
  },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8, padding: 16, paddingBottom: 12 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  earnRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  earnIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  earnLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  earnDetail: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginTop: 1 },
  tierRow: { padding: 16 },
  tierBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  tierBadgeText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  tierMin: { fontSize: 12, fontFamily: "Inter_400Regular" },
  activePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  activePillText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#fff" },
  perkRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 6 },
  perkText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 17 },
  emptyHistory: { padding: 24, alignItems: "center" },
  emptyHistoryText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  historyRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  historyIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  historyDesc: { fontSize: 13, fontFamily: "Inter_500Medium" },
  historyDate: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  historyCoins: { fontSize: 15, fontFamily: "Inter_700Bold" },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 15,
  },
  ctaBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
