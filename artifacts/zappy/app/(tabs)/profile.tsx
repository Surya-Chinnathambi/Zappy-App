import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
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
  const [showPass, setShowPass] = useState(false);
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
    icon, label, value, onPress, danger, badge,
  }: {
    icon: keyof typeof Feather.glyphMap;
    label: string;
    value?: string;
    onPress?: () => void;
    danger?: boolean;
    badge?: number;
  }) => (
    <Pressable onPress={onPress} style={[styles.menuItem, { borderBottomColor: colors.border }]}>
      <View style={[styles.menuIcon, { backgroundColor: danger ? "#FFEBEE" : colors.accent }]}>
        <Feather name={icon} size={18} color={danger ? colors.destructive : colors.primary} />
      </View>
      <Text style={[styles.menuLabel, { color: danger ? colors.destructive : colors.foreground }]}>
        {label}
      </Text>
      <View style={styles.menuRight}>
        {badge != null && badge > 0 && (
          <View style={[styles.menuBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.menuBadgeText}>{badge}</Text>
          </View>
        )}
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

  const deliveredCount = orders.filter((o) => o.status === "delivered").length;
  const savings = orders.reduce((s, o) => s + (o.discount ?? 0), 0);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: bottomPad + 90 }} showsVerticalScrollIndicator={false}>
        {/* User card */}
        <View style={[styles.userCard, { backgroundColor: colors.primary }]}>
          <View style={styles.avatar}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {isLoggedIn && user ? user.name[0].toUpperCase() : "G"}
            </Text>
          </View>
          {isLoggedIn && user ? (
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userPhone}>{user.phone}</Text>
              {user.email ? (
                <Text style={styles.userEmail}>{user.email}</Text>
              ) : null}
              {user.role !== "customer" && (
                <View style={styles.roleBadge}>
                  <Text style={styles.roleText}>{user.role.toUpperCase()}</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.userInfo}>
              <Text style={styles.userName}>Guest User</Text>
              <Text style={styles.guestSub}>Login to access all features</Text>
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

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: "Orders", value: orders.length.toString(), icon: "package" },
            { label: "Delivered", value: deliveredCount.toString(), icon: "check-circle" },
            { label: "Savings", value: `₹${savings}`, icon: "tag" },
          ].map((s) => (
            <View key={s.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name={s.icon as any} size={20} color={colors.primary} />
              <Text style={[styles.statValue, { color: colors.primary }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Shopping section */}
        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>Shopping</Text>
          <MenuItem
            icon="heart"
            label="Wishlist"
            onPress={() => router.push("/wishlist")}
          />
          <MenuItem
            icon="tag"
            label="Offers & Coupons"
            onPress={() => router.push("/offers")}
          />
          <MenuItem
            icon="package"
            label="My Orders"
            onPress={() => router.push("/(tabs)/orders")}
            badge={orders.filter((o) => ["processing", "confirmed", "out_for_delivery"].includes(o.status)).length}
          />
        </View>

        {/* Account section */}
        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>Account</Text>
          {isLoggedIn && user && (
            <MenuItem icon="map-pin" label="Delivery Address" value={user.address ?? "Not set"} onPress={() => {}} />
          )}
          <MenuItem
            icon="bell"
            label="Notifications"
            onPress={() => router.push("/notifications")}
          />
          <MenuItem icon="shield" label="Privacy & Security" onPress={() => {}} />
        </View>

        {/* Support section */}
        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>Support</Text>
          <MenuItem icon="help-circle" label="Help & FAQ" onPress={() => {}} />
          <MenuItem icon="message-circle" label="Contact Us" onPress={() => {}} />
          <MenuItem icon="star" label="Rate the App" onPress={() => {}} />
        </View>

        {/* About section */}
        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>About</Text>
          <MenuItem icon="info" label="App Version" value="1.0.0" />
          <MenuItem icon="file-text" label="Terms & Conditions" onPress={() => {}} />
          <MenuItem icon="lock" label="Privacy Policy" onPress={() => {}} />
        </View>

        {/* Logout */}
        {isLoggedIn && (
          <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MenuItem icon="log-out" label="Logout" onPress={handleLogout} danger />
          </View>
        )}
      </ScrollView>

      {/* Auth Modal */}
      <Modal visible={showAuthModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />

            {/* Modal header */}
            <View style={[styles.modalHero, { backgroundColor: colors.primary }]}>
              <Text style={styles.modalHeroTitle}>⚡ Zappy</Text>
              <Text style={styles.modalHeroSub}>
                {mode === "login" ? "Welcome back!" : "Create your account"}
              </Text>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                {mode === "login" ? "Login" : "Sign Up"}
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

              <View style={styles.phoneRow}>
                <View style={[styles.countryCode, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                  <Text style={[styles.countryCodeText, { color: colors.foreground }]}>🇮🇳 +91</Text>
                </View>
                <TextInput
                  style={[styles.input, { flex: 1, backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  placeholder="Phone number *"
                  placeholderTextColor={colors.mutedForeground}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>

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

              <View style={[styles.passwordRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <TextInput
                  style={[styles.passwordInput, { color: colors.foreground }]}
                  placeholder="Password *"
                  placeholderTextColor={colors.mutedForeground}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                />
                <Pressable onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                  <Feather name={showPass ? "eye-off" : "eye"} size={18} color={colors.mutedForeground} />
                </Pressable>
              </View>

              {authError ? (
                <View style={[styles.errorBox, { backgroundColor: "#FEE2E2" }]}>
                  <Feather name="alert-circle" size={14} color="#DC2626" />
                  <Text style={styles.errorText}>{authError}</Text>
                </View>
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
                <Text style={[styles.switchText, { color: colors.mutedForeground }]}>
                  {mode === "login" ? "Don't have an account? " : "Already have an account? "}
                  <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold" }}>
                    {mode === "login" ? "Sign Up" : "Login"}
                  </Text>
                </Text>
              </Pressable>

              <Pressable onPress={() => setShowAuthModal(false)} style={styles.cancelBtn}>
                <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
              </Pressable>
            </View>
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
  avatarText: { fontSize: 26, fontFamily: "Inter_700Bold" },
  userInfo: { flex: 1 },
  userName: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  userPhone: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)", marginTop: 2 },
  userEmail: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)", marginTop: 1 },
  guestSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)", marginTop: 2, marginBottom: 8 },
  roleBadge: { marginTop: 6, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start" },
  roleText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#fff" },
  authBtns: { flexDirection: "row", gap: 8, marginTop: 4 },
  loginBtn: { borderWidth: 1.5, borderColor: "#fff", borderRadius: 8, paddingHorizontal: 16, paddingVertical: 7 },
  loginBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  registerBtn: { backgroundColor: "#fff", borderRadius: 8, paddingHorizontal: 16, paddingVertical: 7 },
  registerBtnText: { color: "#0C831F", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  statsRow: { flexDirection: "row", padding: 16, gap: 10 },
  statCard: { flex: 1, alignItems: "center", borderRadius: 12, borderWidth: 1, paddingVertical: 14, gap: 4 },
  statValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  menuSection: { borderRadius: 12, borderWidth: 1, marginHorizontal: 16, marginBottom: 12, overflow: "hidden" },
  menuSectionTitle: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, textTransform: "uppercase", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  menuItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, gap: 14 },
  menuIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  menuLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  menuRight: { flexDirection: "row", alignItems: "center", gap: 8, maxWidth: 130 },
  menuValue: { fontSize: 12, fontFamily: "Inter_400Regular" },
  menuBadge: { borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  menuBadgeText: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: "hidden" },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#ccc", alignSelf: "center", marginTop: 12, marginBottom: 0 },
  modalHero: { padding: 20, alignItems: "center" },
  modalHeroTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },
  modalHeroSub: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", marginTop: 4 },
  modalBody: { padding: 20, paddingBottom: 36 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 16 },
  phoneRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  countryCode: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, justifyContent: "center" },
  countryCodeText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 12 },
  passwordRow: { flexDirection: "row", alignItems: "center", borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, marginBottom: 12 },
  passwordInput: { flex: 1, paddingVertical: 13, fontSize: 14, fontFamily: "Inter_400Regular" },
  eyeBtn: { padding: 4 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 8, padding: 10, marginBottom: 12 },
  errorText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", color: "#DC2626" },
  loginSubmitBtn: { borderRadius: 12, paddingVertical: 15, alignItems: "center", marginBottom: 12 },
  loginSubmitText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  switchBtn: { alignItems: "center", paddingVertical: 8 },
  switchText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  cancelBtn: { alignItems: "center", padding: 8 },
  cancelText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
