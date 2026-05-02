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
import { useColors } from "@/hooks/useColors";

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    content: "By downloading, installing, or using the Zappy application ('App'), you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our App.\n\nZappy Quick Commerce Pvt. Ltd. ('Zappy', 'we', 'us', or 'our') reserves the right to modify these terms at any time. Continued use of the App following any changes constitutes acceptance of those changes.",
  },
  {
    title: "2. Eligibility",
    content: "You must be at least 18 years of age to use this App. By using Zappy, you represent and warrant that you are 18 years or older and have the legal capacity to enter into a binding agreement.",
  },
  {
    title: "3. Account Registration",
    content: "To access certain features of the App, you must register for an account. You agree to:\n\n• Provide accurate and complete registration information\n• Maintain the security of your password and account\n• Notify us immediately of any unauthorized use of your account\n• Accept responsibility for all activities that occur under your account\n\nWe reserve the right to terminate accounts at our discretion.",
  },
  {
    title: "4. Orders and Payments",
    content: "All orders placed through the App are subject to product availability. We reserve the right to refuse or cancel any order at our sole discretion.\n\nPrices are subject to change without notice. We strive to display accurate prices but reserve the right to correct pricing errors.\n\nPayment must be made at the time of order or upon delivery as specified. We accept cash on delivery, UPI, debit/credit cards, and net banking.",
  },
  {
    title: "5. Delivery Policy",
    content: "We aim to deliver within 10 minutes of order placement. Delivery times may vary based on location, product availability, and operational conditions.\n\nDelivery is available during operational hours (6 AM – 12 Midnight). We are not liable for delays caused by factors beyond our control including weather, traffic, or natural disasters.",
  },
  {
    title: "6. Returns and Refunds",
    content: "We accept returns for damaged, expired, or incorrectly delivered products reported within 24 hours of delivery.\n\nRefunds will be processed to the original payment method within 5-7 business days. Cash on delivery orders will receive wallet credits.\n\nWe do not accept returns for perishable items unless they are damaged or expired upon delivery.",
  },
  {
    title: "7. Intellectual Property",
    content: "The App and its original content, features, and functionality are owned by Zappy Quick Commerce Pvt. Ltd. and are protected by Indian and international intellectual property laws.\n\nYou may not reproduce, distribute, or create derivative works from our content without explicit written permission.",
  },
  {
    title: "8. Limitation of Liability",
    content: "To the fullest extent permitted by applicable law, Zappy shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the App or our services.\n\nOur total liability shall not exceed the amount paid by you for the specific order giving rise to the claim.",
  },
  {
    title: "9. Governing Law",
    content: "These Terms are governed by the laws of India. Any disputes arising from these Terms or your use of the App shall be subject to the exclusive jurisdiction of the courts in Bangalore, Karnataka, India.",
  },
  {
    title: "10. Contact Information",
    content: "For any questions about these Terms and Conditions, please contact us at:\n\nEmail: legal@zappy.app\nAddress: Zappy Quick Commerce Pvt. Ltd., 12th Floor, RMZ Millenia, Bangalore – 560 052",
  },
];

export default function TermsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Terms & Conditions</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad + 24 }}>
        <View style={[styles.heroBanner, { backgroundColor: colors.primary }]}>
          <Text style={styles.heroEmoji}>📋</Text>
          <Text style={styles.heroTitle}>Terms & Conditions</Text>
          <Text style={styles.heroSub}>Effective from May 1, 2025</Text>
        </View>

        <View style={styles.intro}>
          <Text style={[styles.introText, { color: colors.mutedForeground }]}>
            Please read these Terms and Conditions carefully before using Zappy. They govern your use of our app and services.
          </Text>
        </View>

        {SECTIONS.map((sec) => (
          <View key={sec.title} style={[styles.section, { borderBottomColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{sec.title}</Text>
            <Text style={[styles.sectionContent, { color: colors.mutedForeground }]}>{sec.content}</Text>
          </View>
        ))}

        <Text style={[styles.footer, { color: colors.mutedForeground }]}>
          © 2025 Zappy Quick Commerce Pvt. Ltd. All rights reserved.
        </Text>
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
  intro: { padding: 16, paddingBottom: 0 },
  introText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  section: { padding: 16, borderBottomWidth: 1 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 8 },
  sectionContent: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 22 },
  footer: { textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular", padding: 20 },
});
