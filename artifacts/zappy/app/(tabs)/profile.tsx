import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";

type LoginMode = "login" | "register";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, isLoggedIn, login, register, logout } = useAuth();
  const { orders } = useCart();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [mode, setMode] = useState<LoginMode>("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    setAuthError("");
    if (!phone.trim() || !password.trim()) {
      setAuthError("Please fill in all required fields.");
      return;
    }
    if (mode === "register" && !name.trim()) {
      setAuthError("Please enter your name.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "login") {
        await login(phone.trim(), password.trim());
      } else {
        await register(name.trim(), phone.trim(), password.trim(), email.trim() || undefined);
      }
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowAuthModal(false);
      setName(""); setPhone(""); setPassword(""); setEmail(""); setAuthError("");
    } catch (e: any) {
      setAuthError(e.message ?? "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => {
          if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          logout();
        },
      },
    ]);
  };

  const openModal = (m: LoginMode) => {
    setMode(m);
    setAuthError("");
    setName(""); setPhone(""); setPassword(""); setEmail("");
    setShowAuthModal(true);
  };

  const MenuItem = ({
    icon, label, value, onPress, danger,
  }: {
    icon: keyof typeof Feather.glyphMap;
    label: string;
    value?: string;
    onPress?: () => void;
    danger?: boolean;
  }) => (
    <Pressable onPress={onPress} style={[styles.menuItem, { borderBottomColor: colors.border }]}>
      <View style={[styles.menuIcon, { backgroundColor: danger ? "#FFEBEE" : colors.accent }]}>
        <Feather name={icon} size={18} color={danger ? colors.destructive : colors.primary} />
      </View>
      <Text style={[styles.menuLabel, { color: danger ? colors.destructive : colors.foreground }]}>
        {label}
      </Text>
      <View style={styles.menuRight}>
        {value && (
          <Text style={[styles.menuValue, { color: colors.mutedForeground }]} numberOfLines={1}>
            {value}
          </Text>
        )}
        {onPress && !danger && (
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
        )}
      </View>
    </Pressable>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: bottomPad + 80 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.userCard, { backgroundColor: colors.primary }]}>
          <View style={styles.avatar}>
            <Feather name="user" size={32} color={colors.primary} />
          </View>
          {isLoggedIn && user ? (
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userPhone}>{user.phone}</Text>
              {user.role !== "customer" && (
                <View style={styles.roleBadge}>
                  <Text style={styles.roleText}>{user.role.toUpperCase()}</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.userInfo}>
              <Text style={styles.userName}>Guest User</Text>
              <View style={styles.authBtns}>
                <Pressable onPress={() => openModal("login")} style={styles.loginBtn}>
                  <Text style={styles.loginBtnText}>Login</Text>
                </Pressable>
                <Pressable onPress={() => openModal("register")} style={styles.registerBtn}>
                  <Text style={styles.registerBtnText}>Sign Up</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        <View style={styles.statsRow}>
          {[
            { label: "Orders", value: orders.length.toString() },
            { label: "Delivered", value: orders.filter((o) => o.status === "delivered").length.toString() },
            { label: "Savings", value: "₹0" },
          ].map((s) => (
            <View key={s.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>Account</Text>
          {isLoggedIn && user && (
            <MenuItem icon="map-pin" label="Address" value={user.address ?? "Not set"} />
          )}
          <MenuItem icon="bell" label="Notifications" onPress={() => {}} />
          <MenuItem icon="shield" label="Privacy & Security" onPress={() => {}} />
        </View>

        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>Support</Text>
          <MenuItem icon="help-circle" label="Help & FAQ" onPress={() => {}} />
          <MenuItem icon="message-circle" label="Contact Us" onPress={() => {}} />
          <MenuItem icon="star" label="Rate the App" onPress={() => {}} />
        </View>

        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>About</Text>
          <MenuItem icon="info" label="App Version" value="1.0.0" />
          <MenuItem icon="file-text" label="Terms & Conditions" onPress={() => {}} />
          <MenuItem icon="lock" label="Privacy Policy" onPress={() => {}} />
        </View>

        {isLoggedIn && (
          <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MenuItem icon="log-out" label="Logout" onPress={handleLogout} danger />
          </View>
        )}
      </ScrollView>

      <Modal visible={showAuthModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              {mode === "login" ? "Login to Zappy" : "Create Account"}
            </Text>
            <Text style={[styles.modalSubtitle, { color: colors.mutedForeground }]}>
              {mode === "login" ? "Enter your credentials to continue" : "Join Zappy for faster checkout"}
            </Text>

            {mode === "register" && (
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Full name *"
                placeholderTextColor={colors.mutedForeground}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            )}
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              placeholder="Phone number *"
              placeholderTextColor={colors.mutedForeground}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            {mode === "register" && (
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Email (optional)"
                placeholderTextColor={colors.mutedForeground}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            )}
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              placeholder="Password *"
              placeholderTextColor={colors.mutedForeground}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {authError ? (
              <Text style={[styles.errorText, { color: colors.destructive }]}>{authError}</Text>
            ) : null}

            <Pressable
              onPress={handleAuth}
              disabled={loading}
              style={[styles.loginSubmitBtn, { backgroundColor: loading ? colors.mutedForeground : colors.primary }]}
            >
              <Text style={styles.loginSubmitText}>
                {loading ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setMode(mode === "login" ? "register" : "login")}
              style={styles.switchBtn}
            >
              <Text style={[styles.switchText, { color: colors.primary }]}>
                {mode === "login" ? "Don't have an account? Sign Up" : "Already have an account? Login"}
              </Text>
            </Pressable>

            <Pressable onPress={() => setShowAuthModal(false)} style={styles.cancelBtn}>
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  userCard: { flexDirection: "row", alignItems: "center", padding: 20, gap: 16 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
  userInfo: { flex: 1 },
  userName: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  userPhone: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", marginTop: 2 },
  roleBadge: { marginTop: 6, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start" },
  roleText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#fff" },
  authBtns: { flexDirection: "row", gap: 8, marginTop: 8 },
  loginBtn: { borderWidth: 1.5, borderColor: "#fff", borderRadius: 8, paddingHorizontal: 16, paddingVertical: 7 },
  loginBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  registerBtn: { backgroundColor: "#fff", borderRadius: 8, paddingHorizontal: 16, paddingVertical: 7 },
  registerBtnText: { color: "#0C831F", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  statsRow: { flexDirection: "row", padding: 16, gap: 10 },
  statCard: { flex: 1, alignItems: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 14 },
  statValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  menuSection: { borderRadius: 12, borderWidth: 1, marginHorizontal: 16, marginBottom: 12, overflow: "hidden" },
  menuSectionTitle: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, textTransform: "uppercase", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  menuItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, gap: 14 },
  menuIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  menuLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  menuRight: { flexDirection: "row", alignItems: "center", gap: 8, maxWidth: 120 },
  menuValue: { fontSize: 12, fontFamily: "Inter_400Regular" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 36 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#ccc", alignSelf: "center", marginBottom: 16 },
  modalTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 4 },
  modalSubtitle: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 20 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 12 },
  errorText: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 10 },
  loginSubmitBtn: { borderRadius: 10, paddingVertical: 14, alignItems: "center", marginBottom: 8 },
  loginSubmitText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  switchBtn: { alignItems: "center", padding: 8 },
  switchText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  cancelBtn: { alignItems: "center", padding: 10 },
  cancelText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
