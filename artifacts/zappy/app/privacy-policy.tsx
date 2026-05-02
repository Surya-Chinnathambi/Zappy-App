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
    icon: "database" as const,
    color: "#3B82F6",
    bg: "#EFF6FF",
    title: "Information We Collect",
    content: "We collect the following types of information to provide and improve our services:\n\n• Personal Information: Name, phone number, email address, and delivery address when you create an account.\n• Transaction Data: Order history, payment method details (we do not store full card numbers), and purchase amounts.\n• Location Data: Your real-time location when you use the app to determine delivery availability and estimated time.\n• Device Information: IP address, device type, operating system, and app version for security and troubleshooting.\n• Usage Data: Features you use, pages you visit, and actions you take within the app.",
  },
  {
    icon: "eye" as const,
    color: "#10B981",
    bg: "#ECFDF5",
    title: "How We Use Your Information",
    content: "We use your personal information to:\n\n• Process and deliver your orders\n• Send real-time order status updates and notifications\n• Improve our product catalog and app features\n• Detect and prevent fraud and unauthorized access\n• Communicate offers, promotions, and important service updates\n• Comply with applicable legal and regulatory requirements\n• Provide customer support when you contact us",
  },
  {
    icon: "share-2" as const,
    color: "#8B5CF6",
    bg: "#F5F3FF",
    title: "Information Sharing",
    content: "We do not sell, trade, or rent your personal information to third parties. We may share your information with:\n\n• Delivery Partners: Rider name and phone for delivery coordination only.\n• Payment Processors: Encrypted payment information for transaction processing.\n• Cloud Providers: AWS for secure data storage and app infrastructure.\n• Legal Authorities: When required by law, court order, or government regulation.\n\nAll third parties are required to maintain strict confidentiality of your data.",
  },
  {
    icon: "lock" as const,
    color: "#F59E0B",
    bg: "#FFFBEB",
    title: "Data Security",
    content: "We implement industry-standard security measures to protect your personal information:\n\n• All data is encrypted in transit using TLS 1.3\n• Passwords are hashed using bcrypt with a minimum of 12 rounds\n• Payment data is processed through PCI-DSS compliant payment gateways\n• We conduct regular security audits and vulnerability assessments\n• Access to user data is restricted to authorized personnel only\n\nDespite our best efforts, no security system is impenetrable. We cannot guarantee absolute security of your data.",
  },
  {
    icon: "clock" as const,
    color: "#EC4899",
    bg: "#FDF2F8",
    title: "Data Retention",
    content: "We retain your personal information for as long as:\n\n• Your account remains active\n• It is necessary to provide you with our services\n• Required to comply with legal obligations\n\nOrder history is retained for 3 years for accounting purposes. You may request deletion of your account and personal data at any time through the Privacy & Security settings. Deletion requests are processed within 7 business days.",
  },
  {
    icon: "user-check" as const,
    color: "#14B8A6",
    bg: "#F0FDFA",
    title: "Your Rights",
    content: "Under applicable data protection laws, you have the right to:\n\n• Access: Request a copy of all personal data we hold about you\n• Correction: Request correction of inaccurate or incomplete information\n• Deletion: Request deletion of your personal data ('right to be forgotten')\n• Portability: Receive your data in a machine-readable format\n• Objection: Object to certain types of data processing\n• Withdrawal: Withdraw consent for data processing at any time\n\nTo exercise any of these rights, contact us at privacy@zappy.app",
  },
  {
    icon: "smartphone" as const,
    color: "#F97316",
    bg: "#FFF7ED",
    title: "Cookies & Tracking",
    content: "The Zappy app uses local storage and analytics tools to:\n\n• Remember your login session\n• Store your cart and preferences\n• Analyze app performance and crashes\n• Measure feature adoption to improve the app\n\nYou can control certain tracking through the Privacy & Security settings in the app. Disabling some tracking may affect app functionality.",
  },
  {
    icon: "globe" as const,
    color: "#6366F1",
    bg: "#EEF2FF",
    title: "Children's Privacy",
    content: "Zappy is not intended for children under 18 years of age. We do not knowingly collect personal information from minors.\n\nIf you believe we have inadvertently collected information from a minor, please contact us immediately at privacy@zappy.app and we will delete the information promptly.",
  },
];

export default function PrivacyPolicyScreen() {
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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Privacy Policy</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad + 24 }}>
        <View style={[styles.heroBanner, { backgroundColor: colors.primary }]}>
          <Text style={styles.heroEmoji}>🛡️</Text>
          <Text style={styles.heroTitle}>Privacy Policy</Text>
          <Text style={styles.heroSub}>Last updated: May 1, 2025</Text>
        </View>

        <View style={[styles.introCard, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30" }]}>
          <Feather name="info" size={18} color={colors.primary} />
          <Text style={[styles.introText, { color: colors.foreground }]}>
            Zappy is committed to protecting your privacy. This policy explains how we collect, use, and safeguard your personal information.
          </Text>
        </View>

        {SECTIONS.map((sec) => (
          <View key={sec.title} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIcon, { backgroundColor: sec.bg }]}>
                <Feather name={sec.icon} size={18} color={sec.color} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{sec.title}</Text>
            </View>
            <Text style={[styles.sectionContent, { color: colors.mutedForeground }]}>{sec.content}</Text>
          </View>
        ))}

        <View style={[styles.contactCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.contactTitle, { color: colors.foreground }]}>Questions about Privacy?</Text>
          <Text style={[styles.contactText, { color: colors.mutedForeground }]}>
            Contact our Data Protection Officer at{"\n"}
            <Text style={{ color: colors.primary }}>privacy@zappy.app</Text>
          </Text>
        </View>

        <Text style={[styles.footer, { color: colors.mutedForeground }]}>
          © 2025 Zappy Quick Commerce Pvt. Ltd.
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
  introCard: { flexDirection: "row", gap: 12, margin: 16, borderRadius: 12, borderWidth: 1, padding: 14, alignItems: "flex-start" },
  introText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  section: { marginHorizontal: 16, marginBottom: 10, borderRadius: 14, borderWidth: 1, padding: 16 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  sectionIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  sectionTitle: { flex: 1, fontSize: 15, fontFamily: "Inter_700Bold" },
  sectionContent: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 22 },
  contactCard: { margin: 16, marginBottom: 8, borderRadius: 14, borderWidth: 1, padding: 20, alignItems: "center", gap: 8 },
  contactTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  contactText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  footer: { textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular", paddingBottom: 12 },
});
