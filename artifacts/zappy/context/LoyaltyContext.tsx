import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const COINS_KEY = "zappy_coins";
const HISTORY_KEY = "zappy_coins_history";

export type Tier = "Bronze" | "Silver" | "Gold" | "Platinum";

export interface CoinsHistoryEntry {
  id: string;
  date: string;
  coins: number;
  desc: string;
  type: "earn" | "redeem";
}

interface LoyaltyContextType {
  coins: number;
  tier: Tier;
  tierProgress: number;
  nextTierCoins: number;
  nextTierName: string;
  history: CoinsHistoryEntry[];
  awardCoins: (amount: number, desc?: string) => void;
  coinsForAmount: (amount: number) => number;
}

const TIER_THRESHOLDS: Record<Tier, number> = {
  Bronze: 0,
  Silver: 100,
  Gold: 500,
  Platinum: 2000,
};

const TIER_ORDER: Tier[] = ["Bronze", "Silver", "Gold", "Platinum"];

function getTier(coins: number): Tier {
  let tier: Tier = "Bronze";
  for (const t of TIER_ORDER) {
    if (coins >= TIER_THRESHOLDS[t]) tier = t;
  }
  return tier;
}

function getNextTier(tier: Tier): { name: string; coins: number } {
  const idx = TIER_ORDER.indexOf(tier);
  if (idx === TIER_ORDER.length - 1) return { name: "Platinum", coins: TIER_THRESHOLDS.Platinum };
  const next = TIER_ORDER[idx + 1];
  return { name: next, coins: TIER_THRESHOLDS[next] };
}

function getTierProgress(coins: number, tier: Tier): number {
  const idx = TIER_ORDER.indexOf(tier);
  if (idx === TIER_ORDER.length - 1) return 1;
  const next = TIER_ORDER[idx + 1];
  const from = TIER_THRESHOLDS[tier];
  const to = TIER_THRESHOLDS[next];
  return Math.min(1, (coins - from) / (to - from));
}

const LoyaltyContext = createContext<LoyaltyContextType | null>(null);

export function LoyaltyProvider({ children }: { children: React.ReactNode }) {
  const [coins, setCoins] = useState(0);
  const [history, setHistory] = useState<CoinsHistoryEntry[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const c = await AsyncStorage.getItem(COINS_KEY);
        if (c) setCoins(parseInt(c, 10));
        const h = await AsyncStorage.getItem(HISTORY_KEY);
        if (h) setHistory(JSON.parse(h));
      } catch {}
    })();
  }, []);

  const awardCoins = useCallback(async (earned: number, desc = "Order reward") => {
    if (earned <= 0) return;
    const entry: CoinsHistoryEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      coins: earned,
      desc,
      type: "earn",
    };
    setCoins((prev) => {
      const next = prev + earned;
      AsyncStorage.setItem(COINS_KEY, String(next));
      return next;
    });
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const coinsForAmount = useCallback((amount: number) => Math.floor(amount / 10), []);

  const tier = getTier(coins);
  const nextTier = getNextTier(tier);
  const tierProgress = getTierProgress(coins, tier);

  return (
    <LoyaltyContext.Provider
      value={{
        coins,
        tier,
        tierProgress,
        nextTierCoins: nextTier.coins,
        nextTierName: nextTier.name,
        history,
        awardCoins,
        coinsForAmount,
      }}
    >
      {children}
    </LoyaltyContext.Provider>
  );
}

export function useLoyalty() {
  const ctx = useContext(LoyaltyContext);
  if (!ctx) throw new Error("useLoyalty must be used within LoyaltyProvider");
  return ctx;
}

export const TIER_COLORS: Record<Tier, { bg: string; text: string; border: string }> = {
  Bronze: { bg: "#FDF2E9", text: "#935116", border: "#E59866" },
  Silver: { bg: "#F2F3F4", text: "#626567", border: "#ABB2B9" },
  Gold: { bg: "#FEFCE8", text: "#B7770D", border: "#F8BE03" },
  Platinum: { bg: "#EEF2FF", text: "#3730A3", border: "#818CF8" },
};
