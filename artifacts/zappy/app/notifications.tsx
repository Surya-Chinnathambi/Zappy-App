import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

interface Notification {
  id: string;
  type: "order" | "offer" | "promo" | "system";
  title: string;
  desc: string;
  time: string;
  unread: boolean;
  icon: keyof typeof Feather.glyphMap;
  iconBg: string;
  iconColor: string;
}

const NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "order",
    title: "Order Out for Delivery! 🚴",
    desc: "Your order #ABC123 is on its way. Rider will arrive in ~5 mins.",
    time: "2 min ago",
    unread: true,
    icon: "truck",
    iconBg: "#EFF6FF",
    iconColor: "#3B82F6",
  },
  {
    id: "2",
    type: "offer",
    title: "20% off on Dairy products 🥛",
    desc: "Use code DAIRY20 and save big on milk, curd, paneer & more. Valid today only!",
    time: "1 hour ago",
    unread: true,
    icon: "tag",
    iconBg: "#FFF7ED",
    iconColor: "#F97316",
  },
  {
    id: "3",
    type: "order",
    title: "Order Delivered ✅",
    desc: "Your order #XYZ789 has been delivered. We hope you loved it!",
    time: "Yesterday",
    unread: false,
    icon: "check-circle",
    iconBg: "#F0FDF4",
    iconColor: "#16A34A",
  },
  {
    id: "4",
    type: "promo",
    title: "Free delivery this weekend! 🎉",
    desc: "No minimum order required. Shop now and get free delivery on all orders.",
    time: "2 days ago",
    unread: false,
    icon: "gift",
    iconBg: "#F5F3FF",
    iconColor: "#8B5CF6",
  },
  {
    id: "5",
    type: "system",
    title: "New categories added 🛒",
    desc: "We've added 50+ new products across Snacks & Beverages. Explore now!",
    time: "3 days ago",
    unread: false,
    icon: "shopping-bag",
    iconBg: "#DCFCE7",
    iconColor: "#16A34A",
  },
  {
    id: "6",
    type: "offer",
    title: "Flash Sale: Fruits at 30% off 🍎",
    desc: "Limited time offer on fresh fruits. Grab them before they're gone!",
    time: "4 days ago",
    unread: false,
    icon: "zap",
    iconBg: "#FEF9C3",
    iconColor: "#CA8A04",
  },
  {
    id: "7",
    type: "order",
    title: "Order Confirmed 🎯",
    desc: "Your order has been confirmed and is being prepared by the store.",
    time: "5 days ago",
    unread: false,
    icon: "file-text",
    iconBg: "#F0FDF4",
    iconColor: "#16A34A",
  },
];

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const today = notifications.filter((n) => n.time.includes("min") || n.time.includes("hour"));
  const earlier = notifications.filter((n) => !n.time.includes("min") && !n.time.includes("hour"));

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        {unreadCount > 0 ? (
          <Pressable onPress={markAllRead} style={styles.markAllBtn}>
            <Text style={[styles.markAllText, { color: colors.primary }]}>Mark all read</Text>
          </Pressable>
        ) : (
          <View style={{ width: 80 }} />
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 24 }}
      >
        {today.length > 0 && (
          <>
            <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>Today</Text>
            {today.map((n) => (
              <NotifItem key={n.id} notif={n} colors={colors} onPress={() => markRead(n.id)} />
            ))}
          </>
        )}

        {earlier.length > 0 && (
          <>
            <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>Earlier</Text>
            {earlier.map((n) => (
              <NotifItem key={n.id} notif={n} colors={colors} onPress={() => markRead(n.id)} />
            ))}
          </>
        )}

        {notifications.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="bell-off" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No notifications</Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              You're all caught up! We'll notify you about your orders and offers.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function NotifItem({ notif, colors, onPress }: { notif: Notification; colors: any; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.notifItem,
        {
          backgroundColor: notif.unread ? colors.accent : colors.card,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={[styles.notifIcon, { backgroundColor: notif.iconBg }]}>
        <Feather name={notif.icon} size={20} color={notif.iconColor} />
      </View>
      <View style={styles.notifBody}>
        <Text style={[styles.notifTitle, { color: colors.foreground }]}>{notif.title}</Text>
        <Text style={[styles.notifDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
          {notif.desc}
        </Text>
        <Text style={[styles.notifTime, { color: colors.mutedForeground }]}>{notif.time}</Text>
      </View>
      {notif.unread && (
        <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  unreadBadge: { borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  unreadBadgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
  markAllBtn: { paddingVertical: 4 },
  markAllText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  groupLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.8, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  notifItem: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  notifIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  notifBody: { flex: 1 },
  notifTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", lineHeight: 20 },
  notifDesc: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 3, lineHeight: 18 },
  notifTime: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 5 },
  unreadDot: { width: 9, height: 9, borderRadius: 4.5, marginTop: 6 },
  emptyState: { alignItems: "center", justifyContent: "center", padding: 48, gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  emptyDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
});
