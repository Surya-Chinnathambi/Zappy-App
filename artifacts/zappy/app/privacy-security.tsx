import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

export default function PrivacySecurityScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [biometric, setBiometric] = useState(false);
  const [locationAccess, setLocationAccess] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(true);
  const [dataSharing, setDataSharing] = useState(false);
  const [orderUpdates, setOrderUpdates] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);

  const toggle = (setter: (v: boolean) => void, val: boolean, label: string) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setter(!val);
  };

  const handleDeleteData = () => {
    Alert.alert(
      "Delete All Data",
      "This will permanently delete your account and all associated data. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => Alert.alert("Request Submitted", "Your data deletion request has been submitted. We'll process it within 7 business days.") },
      ]
    );
  };

  const SettingRow = ({ icon, label, sub, value, onToggle, iconColor = colors.primary, iconBg = colors.primary + "20" }: {
    icon: keyof typeof Feather.glyphMap;
    label: string;
    sub?: string;
    value: boolean;
    onToggle: () => void;
    iconColor?: string;
    iconBg?: string;
  }) => (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
        <Feather name={icon} size={18} color={iconColor} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: colors.foreground }]}>{label}</Text>
        {sub && <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>{sub}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#fff"
      />
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Privacy & Security</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad + 24 }}>
        <View style={[styles.heroBanner, { backgroundColor: colors.primary }]}>
          <Text style={styles.heroEmoji}>🔒</Text>
          <Text style={styles.heroTitle}>Your privacy matters</Text>
          <Text style={styles.heroSub}>Control how your data is used</Text>
        </View>

        {/* Security */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>SECURITY</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <SettingRow
              icon="smartphone"
              label="Biometric Login"
              sub="Use fingerprint or face ID to sign in"
              value={biometric}
              onToggle={() => toggle(setBiometric, biometric, "Biometric Login")}
              iconColor="#3B82F6"
              iconBg="#EFF6FF"
            />
            <SettingRow
              icon="shield"
              label="Two-Factor Authentication"
              sub="Extra layer of security via OTP"
              value={twoFactor}
              onToggle={() => toggle(setTwoFactor, twoFactor, "2FA")}
              iconColor="#10B981"
              iconBg="#ECFDF5"
            />
          </View>
        </View>

        {/* Privacy */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>PRIVACY</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <SettingRow
              icon="map-pin"
              label="Location Access"
              sub="Required for delivery tracking"
              value={locationAccess}
              onToggle={() => toggle(setLocationAccess, locationAccess, "Location")}
              iconColor="#F59E0B"
              iconBg="#FFFBEB"
            />
            <SettingRow
              icon="share-2"
              label="Data Sharing"
              sub="Share anonymized usage data to improve the app"
              value={dataSharing}
              onToggle={() => toggle(setDataSharing, dataSharing, "Data Sharing")}
              iconColor="#8B5CF6"
              iconBg="#F5F3FF"
            />
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>COMMUNICATIONS</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <SettingRow
              icon="bell"
              label="Order Updates"
              sub="Get notified about your order status"
              value={orderUpdates}
              onToggle={() => toggle(setOrderUpdates, orderUpdates, "Order Updates")}
            />
            <SettingRow
              icon="mail"
              label="Marketing Emails"
              sub="Receive deals, offers and promotions"
              value={marketingEmails}
              onToggle={() => toggle(setMarketingEmails, marketingEmails, "Marketing Emails")}
            />
          </View>
        </View>

        {/* Data */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>YOUR DATA</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Pressable
              style={[styles.row, { borderBottomColor: colors.border }]}
              onPress={() => Alert.alert("Download Data", "We'll email you a copy of all your data within 48 hours.")}
            >
              <View style={[styles.rowIcon, { backgroundColor: "#ECFDF5" }]}>
                <Feather name="download" size={18} color="#10B981" />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowLabel, { color: colors.foreground }]}>Download My Data</Text>
                <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>Get a copy of your orders, profile & activity</Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </Pressable>
            <Pressable
              style={[styles.row, { borderBottomWidth: 0 }]}
              onPress={handleDeleteData}
            >
              <View style={[styles.rowIcon, { backgroundColor: "#FEE2E2" }]}>
                <Feather name="trash-2" size={18} color="#DC2626" />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowLabel, { color: "#DC2626" }]}>Delete My Account & Data</Text>
                <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>Permanently remove everything</Text>
              </View>
              <Feather name="chevron-right" size={16} color="#DC2626" />
            </Pressable>
          </View>
        </View>

        <Text style={[styles.lastUpdated, { color: colors.mutedForeground }]}>
          Privacy Policy last updated: May 1, 2025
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
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, marginBottom: 10 },
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  rowIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  rowText: { flex: 1 },
  rowLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  rowSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  lastUpdated: { textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 20, marginBottom: 8 },
});
