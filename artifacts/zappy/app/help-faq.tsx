import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FAQS = [
  {
    category: "Orders",
    icon: "shopping-bag" as const,
    color: "#3B82F6",
    bg: "#EFF6FF",
    items: [
      { q: "How do I place an order?", a: "Browse products, add them to your cart, and tap 'Place Order'. You can pay on delivery or via UPI. Your order will arrive in 10 minutes!" },
      { q: "Can I modify my order after placing it?", a: "You can cancel or modify your order within 2 minutes of placing it. After that, the order is sent to our store for packing." },
      { q: "What if an item is out of stock?", a: "If an item goes out of stock after you place your order, we'll refund the amount to your Zappy wallet or original payment method within 24 hours." },
      { q: "How do I track my order?", a: "Go to the Orders tab to see live tracking of your delivery. You'll also receive notifications at every step." },
    ],
  },
  {
    category: "Delivery",
    icon: "truck" as const,
    color: "#10B981",
    bg: "#ECFDF5",
    items: [
      { q: "What is the delivery time?", a: "We deliver in 10 minutes to most areas. In some locations or during peak hours, it may take up to 20 minutes." },
      { q: "Is there a delivery fee?", a: "Delivery is free on orders above ₹199. A small delivery fee of ₹25 applies on orders below ₹199. You can also use coupon FREEDEL for free delivery." },
      { q: "What are your delivery hours?", a: "We deliver from 6 AM to 12 midnight, 7 days a week including public holidays." },
      { q: "Do you deliver to my area?", a: "We currently serve select pin codes. You can check availability by entering your delivery address on the home screen." },
    ],
  },
  {
    category: "Payments & Refunds",
    icon: "credit-card" as const,
    color: "#8B5CF6",
    bg: "#F5F3FF",
    items: [
      { q: "What payment methods are accepted?", a: "We accept Cash on Delivery, UPI (GPay, PhonePe, Paytm), debit/credit cards, and net banking." },
      { q: "How do I apply a coupon?", a: "On the cart screen, tap 'Apply Coupon' and enter your code. Active coupons: ZAPPY20 (20% off), FREEDEL (free delivery), FLAT50 (₹50 off)." },
      { q: "When will I get my refund?", a: "Refunds are processed within 2-3 business days. UPI/card refunds may take 5-7 business days to reflect in your bank account." },
      { q: "My payment failed but money was deducted.", a: "Don't worry — if your payment was deducted but the order wasn't placed, the amount will be auto-refunded within 48 hours. Contact us if it takes longer." },
    ],
  },
  {
    category: "Account",
    icon: "user" as const,
    color: "#F59E0B",
    bg: "#FFFBEB",
    items: [
      { q: "How do I change my phone number?", a: "Phone number changes require identity verification. Please contact our support team and we'll help you update it securely." },
      { q: "How do I delete my account?", a: "To request account deletion, contact us at support@zappy.app. We'll process your request within 7 business days and delete all your data." },
      { q: "I forgot my password. How do I reset it?", a: "On the login screen, tap 'Forgot Password' and we'll send a reset OTP to your registered phone number." },
    ],
  },
];

export default function HelpFAQScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggle = (key: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((prev) => (prev === key ? null : key));
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Help & FAQ</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad + 24 }}>
        <View style={[styles.heroBanner, { backgroundColor: colors.primary }]}>
          <Text style={styles.heroEmoji}>🤔</Text>
          <Text style={styles.heroTitle}>How can we help?</Text>
          <Text style={styles.heroSub}>Find answers to common questions below</Text>
        </View>

        {FAQS.map((section) => (
          <View key={section.category} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIcon, { backgroundColor: section.bg }]}>
                <Feather name={section.icon} size={16} color={section.color} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{section.category}</Text>
            </View>
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {section.items.map((item, i) => {
                const key = `${section.category}-${i}`;
                const open = expanded === key;
                return (
                  <View key={key}>
                    <Pressable
                      onPress={() => toggle(key)}
                      style={[styles.faqRow, { borderBottomColor: colors.border, borderBottomWidth: i < section.items.length - 1 || open ? 1 : 0 }]}
                    >
                      <Text style={[styles.question, { color: colors.foreground }]}>{item.q}</Text>
                      <Feather name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.mutedForeground} />
                    </Pressable>
                    {open && (
                      <View style={[styles.answer, { backgroundColor: colors.accent, borderBottomColor: colors.border, borderBottomWidth: i < section.items.length - 1 ? 1 : 0 }]}>
                        <Text style={[styles.answerText, { color: colors.mutedForeground }]}>{item.a}</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        ))}

        <View style={[styles.contactCard, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "40" }]}>
          <Feather name="headphones" size={28} color={colors.primary} />
          <Text style={[styles.contactTitle, { color: colors.foreground }]}>Still need help?</Text>
          <Text style={[styles.contactDesc, { color: colors.mutedForeground }]}>
            Our support team is available 6 AM – 12 midnight, 7 days a week.
          </Text>
          <Pressable
            onPress={() => router.push("/contact-us" as any)}
            style={[styles.contactBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="message-circle" size={16} color="#fff" />
            <Text style={styles.contactBtnText}>Contact Support</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  heroBanner: { padding: 28, alignItems: "center", gap: 6 },
  heroEmoji: { fontSize: 40 },
  heroTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  heroSub: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)" },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  sectionIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  faqRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  question: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium", lineHeight: 20 },
  answer: { padding: 16, paddingTop: 12 },
  answerText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  contactCard: { margin: 16, marginTop: 24, borderRadius: 16, borderWidth: 1, padding: 24, alignItems: "center", gap: 8 },
  contactTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginTop: 4 },
  contactDesc: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  contactBtn: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 12, marginTop: 6 },
  contactBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
