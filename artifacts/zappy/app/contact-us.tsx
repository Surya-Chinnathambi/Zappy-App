import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

const CHANNELS = [
  { icon: "message-circle" as const, label: "Live Chat", sub: "Avg. reply in 2 mins", color: "#10B981", bg: "#ECFDF5", action: "chat" },
  { icon: "phone" as const, label: "Call Us", sub: "1800-123-ZAPPY (free)", color: "#3B82F6", bg: "#EFF6FF", action: "call" },
  { icon: "mail" as const, label: "Email Us", sub: "support@zappy.app", color: "#8B5CF6", bg: "#F5F3FF", action: "email" },
  { icon: "instagram" as const, label: "Instagram", sub: "@zappyindia", color: "#E1306C", bg: "#FFF0F5", action: "instagram" },
];

export default function ContactUsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleChannel = (action: string) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    switch (action) {
      case "call":
        Linking.openURL("tel:18001239277");
        break;
      case "email":
        Linking.openURL("mailto:support@zappy.app?subject=Support%20Request");
        break;
      case "instagram":
        Linking.openURL("https://instagram.com/zappyindia");
        break;
      case "chat":
        Alert.alert("Live Chat", "Our live chat is available 6 AM – 12 midnight.\n\nStarting chat session...");
        break;
    }
  };

  const handleSend = () => {
    if (!name.trim() || !message.trim()) {
      Alert.alert("Missing Info", "Please enter your name and message.");
      return;
    }
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSent(true);
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 1200);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Contact Us</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad + 24 }}>
        <View style={[styles.heroBanner, { backgroundColor: colors.primary }]}>
          <Text style={styles.heroEmoji}>💬</Text>
          <Text style={styles.heroTitle}>We're here to help</Text>
          <Text style={styles.heroSub}>Available 6 AM – 12 midnight, every day</Text>
        </View>

        {/* Quick channels */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>REACH US VIA</Text>
          <View style={styles.channelsGrid}>
            {CHANNELS.map((ch) => (
              <Pressable
                key={ch.action}
                onPress={() => handleChannel(ch.action)}
                style={[styles.channelCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.channelIcon, { backgroundColor: ch.bg }]}>
                  <Feather name={ch.icon} size={22} color={ch.color} />
                </View>
                <Text style={[styles.channelLabel, { color: colors.foreground }]}>{ch.label}</Text>
                <Text style={[styles.channelSub, { color: colors.mutedForeground }]}>{ch.sub}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Message form */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>OR SEND A MESSAGE</Text>

          {sent ? (
            <View style={[styles.successCard, { backgroundColor: "#ECFDF5", borderColor: "#6EE7B7" }]}>
              <Feather name="check-circle" size={40} color="#10B981" />
              <Text style={[styles.successTitle, { color: "#065F46" }]}>Message Sent!</Text>
              <Text style={[styles.successDesc, { color: "#047857" }]}>
                Thanks for reaching out! We'll get back to you within 2 hours.
              </Text>
              <Pressable
                onPress={() => { setSent(false); setName(""); setEmail(""); setSubject(""); setMessage(""); }}
                style={[styles.newMsgBtn, { backgroundColor: "#10B981" }]}
              >
                <Text style={styles.newMsgText}>Send Another</Text>
              </Pressable>
            </View>
          ) : (
            <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Your name *"
                placeholderTextColor={colors.mutedForeground}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Email address (optional)"
                placeholderTextColor={colors.mutedForeground}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Subject"
                placeholderTextColor={colors.mutedForeground}
                value={subject}
                onChangeText={setSubject}
              />
              <TextInput
                style={[styles.textarea, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Describe your issue or question *"
                placeholderTextColor={colors.mutedForeground}
                value={message}
                onChangeText={setMessage}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />
              <Pressable
                onPress={handleSend}
                disabled={sending}
                style={[styles.sendBtn, { backgroundColor: sending ? colors.mutedForeground : colors.primary }]}
              >
                <Feather name="send" size={16} color="#fff" />
                <Text style={styles.sendBtnText}>{sending ? "Sending..." : "Send Message"}</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.infoTitle, { color: colors.foreground }]}>📍 Our Office</Text>
          <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
            Zappy Quick Commerce Pvt. Ltd.{"\n"}
            12th Floor, RMZ Millenia,{"\n"}
            Bangalore – 560 052, Karnataka
          </Text>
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
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, marginBottom: 10 },
  channelsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  channelCard: { width: "47.5%", borderRadius: 14, borderWidth: 1, padding: 16, alignItems: "center", gap: 8 },
  channelIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  channelLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  channelSub: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  formCard: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 4 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 8 },
  textarea: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, fontFamily: "Inter_400Regular", minHeight: 110, marginBottom: 12 },
  sendBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, paddingVertical: 14 },
  sendBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  successCard: { borderRadius: 14, borderWidth: 1, padding: 28, alignItems: "center", gap: 10 },
  successTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  successDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  newMsgBtn: { borderRadius: 10, paddingHorizontal: 20, paddingVertical: 12, marginTop: 6 },
  newMsgText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  infoCard: { margin: 16, marginTop: 16, borderRadius: 14, borderWidth: 1, padding: 20, gap: 8 },
  infoTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  infoText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 22 },
});
