import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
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
import { useLanguage } from "@/context/LanguageContext";
import { Language } from "@/lib/i18n";
import { useLoyalty, TIER_COLORS } from "@/context/LoyaltyContext";

type LoginMode = "login" | "register";

const ADMIN_URL = `https://${process.env["EXPO_PUBLIC_DOMAIN"]}/admin/`;

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, isLoggedIn, login, register, logout, token, updateUser } = useAuth();
  const { orders } = useCart();
  const { language, setLanguage, t } = useLanguage();
  const { coins, tier, tierProgress, nextTierCoins, nextTierName } = useLoyalty();
  const tierColors = TIER_COLORS[tier];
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
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addrType, setAddrType] = useState<"Home" | "Work" | "Other">("Home");
  const [addrHouse, setAddrHouse] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrLandmark, setAddrLandmark] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPincode, setAddrPincode] = useState("");

  const openAddressModal = () => {
    const existing = user?.address ?? "";
    const parts = existing.split(",").map((s: string) => s.trim());
    const hasLandmark = parts.length >= 5;
    setAddrHouse(parts[0] ?? "");
    setAddrStreet(parts[1] ?? "");
    if (hasLandmark) {
      setAddrLandmark(parts[2]?.replace(/^Near\s+/i, "") ?? "");
      setAddrCity(parts[3] ?? "");
      const [st, pin] = (parts[4] ?? "").split(/\s*-\s*/);
      setAddrState(st?.trim() ?? ""); setAddrPincode(pin?.trim() ?? "");
    } else {
      setAddrLandmark("");
      setAddrCity(parts[2] ?? "");
      const [st, pin] = (parts[3] ?? "").split(/\s*-\s*/);
      setAddrState(st?.trim() ?? ""); setAddrPincode(pin?.trim() ?? "");
    }
    setShowAddressModal(true);
  };

  const saveAddress = () => {
    if (!addrHouse.trim() || !addrStreet.trim() || !addrCity.trim() || !addrState.trim() || !addrPincode.trim()) {
      Alert.alert("Address Incomplete", "Please fill all required fields (marked with *).");
      return;
    }
    const parts = [addrHouse, addrStreet, addrLandmark ? `Near ${addrLandmark}` : "", addrCity, `${addrState} - ${addrPincode}`].filter(Boolean);
    updateUser({ address: parts.join(", ") });
    setShowAddressModal(false);
  };
  const [showRateModal, setShowRateModal] = useState(false);
  const [ratingStars, setRatingStars] = useState(0);
  const [ratingDone, setRatingDone] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  const openEditModal = () => {
    setEditName(user?.name ?? "");
    setEditEmail(user?.email ?? "");
    setShowEditModal(true);
  };

  const saveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert("Name required", "Please enter your name.");
      return;
    }
    setEditLoading(true);
    try {
      await updateUser({ name: editName.trim(), email: editEmail.trim() || undefined });
      setShowEditModal(false);
    } catch {
      Alert.alert("Error", "Could not update profile. Please try again.");
    } finally {
      setEditLoading(false);
    }
  };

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

  const handleLogout = () => setShowLogoutConfirm(true);

  const confirmLogout = async () => {
    setShowLogoutConfirm(false);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
  };

  const openAdminPanel = () => {
    const url = token ? `${ADMIN_URL}?token=${encodeURIComponent(token)}` : ADMIN_URL;
    Linking.openURL(url);
  };

  const openModal = (m: LoginMode) => {
    setMode(m);
    setAuthError("");
    setName(""); setPhone(""); setPassword(""); setEmail("");
    setShowAuthModal(true);
  };

  const isAdmin = user?.role === "admin" || user?.role === "superadmin";

  const MenuItem = ({
    icon, label, value, onPress, danger, badge, highlight,
  }: {
    icon: keyof typeof Feather.glyphMap;
    label: string;
    value?: string;
    onPress?: () => void;
    danger?: boolean;
    badge?: number;
    highlight?: boolean;
  }) => (
    <Pressable onPress={onPress} style={[styles.menuItem, { borderBottomColor: colors.border }]}>
      <View style={[styles.menuIcon, {
        backgroundColor: danger ? "#FFEBEE" : highlight ? colors.primary + "20" : colors.accent,
      }]}>
        <Feather
          name={icon}
          size={18}
          color={danger ? colors.destructive : highlight ? colors.primary : colors.primary}
        />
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
  const activeOrderCount = orders.filter((o) => ["processing", "confirmed", "out_for_delivery"].includes(o.status)).length;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: bottomPad + 90 }} showsVerticalScrollIndicator={false}>
        {/* User card — extends to top of screen, replaces the plain header */}
        <View style={[styles.userCard, { backgroundColor: colors.primary, paddingTop: topPad + 20 }]}>
          <View style={styles.avatar}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {isLoggedIn && user ? user.name[0].toUpperCase() : "G"}
            </Text>
          </View>
          {isLoggedIn && user ? (
            <View style={styles.userInfo}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text style={styles.userName}>{user.name}</Text>
                <Pressable onPress={openEditModal} hitSlop={8} style={styles.editProfileBtn}>
                  <Feather name="edit-2" size={13} color="rgba(255,255,255,0.85)" />
                </Pressable>
              </View>
              <Text style={styles.userPhone}>+91 {user.phone}</Text>
              {user.email ? <Text style={styles.userEmail}>{user.email}</Text> : null}
              {user.role !== "customer" && (
                <View style={styles.roleBadge}>
                  <Text style={styles.roleText}>{user.role.toUpperCase()}</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{t("guestUser")}</Text>
              <Text style={styles.guestSub}>{t("loginToAccess")}</Text>
              <View style={styles.authBtns}>
                <Pressable onPress={() => openModal("login")} style={styles.loginBtn}>
                  <Text style={styles.loginBtnText}>{t("login")}</Text>
                </Pressable>
                <Pressable onPress={() => openModal("register")} style={styles.registerBtn}>
                  <Text style={styles.registerBtnText}>{t("signUp")}</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: t("orders"), value: orders.length.toString(), icon: "package" },
            { label: t("delivered"), value: deliveredCount.toString(), icon: "check-circle" },
            { label: t("saving"), value: `₹${savings}`, icon: "tag" },
          ].map((s) => (
            <View key={s.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name={s.icon as any} size={20} color={colors.primary} />
              <Text style={[styles.statValue, { color: colors.primary }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Zappy Coins Card ── */}
        <Pressable
          onPress={() => router.push("/zappy-coins" as any)}
          style={[styles.coinsCard, { backgroundColor: tierColors.bg, borderColor: tierColors.border }]}
        >
          <View style={styles.coinsCardTop}>
            <View style={[styles.coinsBadge, { backgroundColor: tierColors.border }]}>
              <Text style={{ fontSize: 20 }}>🪙</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text style={[styles.coinsAmount, { color: tierColors.text }]}>{coins} coins</Text>
                <View style={[styles.tierPill, { backgroundColor: tierColors.text }]}>
                  <Text style={styles.tierPillText}>{tier}</Text>
                </View>
              </View>
              <Text style={[styles.coinsEarnRate, { color: tierColors.text + "aa" }]}>
                Earn 1 coin per ₹10 spent
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={tierColors.text} />
          </View>
          {tier !== "Platinum" && (
            <>
              <View style={[styles.progressTrack, { backgroundColor: tierColors.border + "50" }]}>
                <View
                  style={[styles.progressFill, {
                    backgroundColor: tierColors.text,
                    width: `${Math.round(tierProgress * 100)}%` as any,
                  }]}
                />
              </View>
              <Text style={[styles.progressLabel, { color: tierColors.text + "99" }]}>
                {nextTierCoins - coins} more coins to reach {nextTierName}
              </Text>
            </>
          )}
        </Pressable>

        {/* Admin Panel section (only for admin/superadmin) */}
        {isAdmin && (
          <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>{t("administration")}</Text>
            <MenuItem icon="settings" label={t("adminPanel")} highlight onPress={openAdminPanel} />
          </View>
        )}

        {/* Shopping section */}
        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>{t("shopping")}</Text>
          <MenuItem icon="heart" label={t("wishlist")} onPress={() => router.push("/wishlist")} />
          <MenuItem icon="tag" label={t("offersAndCoupons")} onPress={() => router.push("/offers")} />
          <MenuItem icon="package" label={t("myOrders")} onPress={() => router.push("/(tabs)/orders")} badge={activeOrderCount} />
        </View>

        {/* Account section */}
        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>{t("account")}</Text>
          {isLoggedIn && user && (
            <MenuItem
              icon="map-pin"
              label={t("deliveryAddress")}
              value={user.address ?? t("notSet")}
              onPress={openAddressModal}
            />
          )}
          <MenuItem icon="bell" label={t("notifications")} onPress={() => router.push("/notifications")} />
          <MenuItem icon="shield" label={t("privacySecurity")} onPress={() => router.push("/privacy-security" as any)} />

          {/* Language selector */}
          <View style={[styles.menuItem, { borderBottomColor: colors.border, borderBottomWidth: 0 }]}>
            <View style={[styles.menuIcon, { backgroundColor: colors.primary + "20" }]}>
              <Feather name="globe" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.foreground }]}>{t("language")}</Text>
            <View style={styles.langToggle}>
              {(["en", "ta"] as Language[]).map((lang) => (
                <Pressable
                  key={lang}
                  onPress={() => {
                    setLanguage(lang);
                    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={[
                    styles.langBtn,
                    {
                      backgroundColor: language === lang ? colors.primary : colors.muted,
                      borderColor: language === lang ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.langBtnText, { color: language === lang ? "#fff" : colors.mutedForeground }]}>
                    {lang === "en" ? "EN" : "தமிழ்"}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {/* Support section */}
        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>{t("support")}</Text>
          <MenuItem icon="help-circle" label={t("helpFaq")} onPress={() => router.push("/help-faq" as any)} />
          <MenuItem icon="message-circle" label={t("contactUs")} onPress={() => router.push("/contact-us" as any)} />
          <MenuItem icon="star" label={t("rateApp")} onPress={() => { setRatingStars(0); setRatingDone(false); setShowRateModal(true); }} />
        </View>

        {/* About section */}
        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.menuSectionTitle, { color: colors.mutedForeground }]}>{t("about")}</Text>
          <MenuItem icon="info" label={t("appVersion")} value="1.0.0" />
          <MenuItem icon="file-text" label={t("terms")} onPress={() => router.push("/terms" as any)} />
          <MenuItem icon="lock" label={t("privacyPolicy")} onPress={() => router.push("/privacy-policy" as any)} />
        </View>

        {/* Logout */}
        {isLoggedIn && (
          <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MenuItem icon="log-out" label={t("logout")} onPress={handleLogout} danger />
          </View>
        )}
      </ScrollView>

      {/* Logout Confirm Modal */}
      <Modal visible={showLogoutConfirm} animationType="fade" transparent>
        <View style={styles.confirmOverlay}>
          <View style={[styles.confirmSheet, { backgroundColor: colors.card }]}>
            <View style={[styles.confirmIcon, { backgroundColor: "#FEE2E2" }]}>
              <Feather name="log-out" size={28} color={colors.destructive} />
            </View>
            <Text style={[styles.confirmTitle, { color: colors.foreground }]}>Logout?</Text>
            <Text style={[styles.confirmDesc, { color: colors.mutedForeground }]}>
              Are you sure you want to logout from Zappy?
            </Text>
            <Pressable
              onPress={confirmLogout}
              style={[styles.confirmBtn, { backgroundColor: colors.destructive }]}
            >
              <Text style={styles.confirmBtnText}>Yes, Logout</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowLogoutConfirm(false)}
              style={[styles.cancelConfirmBtn, { backgroundColor: colors.muted }]}
            >
              <Text style={[styles.cancelConfirmText, { color: colors.foreground }]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Address Edit Modal — Flipkart style */}
      <Modal visible={showAddressModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.addrSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />
            <View style={styles.addrHeader}>
              <View>
                <Text style={[styles.addrTitle, { color: colors.foreground }]}>Delivery Address</Text>
                <Text style={[styles.addrSub, { color: colors.mutedForeground }]}>Where should we deliver?</Text>
              </View>
              <Pressable onPress={() => setShowAddressModal(false)} style={[styles.addrCloseBtn, { backgroundColor: colors.muted }]}>
                <Feather name="x" size={18} color={colors.foreground} />
              </Pressable>
            </View>
            <ScrollView style={styles.addrScroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {/* Address type */}
              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>Address Type</Text>
              <View style={styles.addrTypeRow}>
                {(["Home", "Work", "Other"] as const).map((type) => (
                  <Pressable key={type} onPress={() => setAddrType(type)}
                    style={[styles.addrTypeChip, { borderColor: addrType === type ? colors.primary : colors.border, backgroundColor: addrType === type ? colors.primary + "15" : colors.muted }]}>
                    <Feather name={type === "Home" ? "home" : type === "Work" ? "briefcase" : "map-pin"} size={13} color={addrType === type ? colors.primary : colors.mutedForeground} />
                    <Text style={[styles.addrTypeLabel, { color: addrType === type ? colors.primary : colors.foreground, fontFamily: addrType === type ? "Inter_700Bold" : "Inter_500Medium" }]}>{type}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>House / Flat / Block No. <Text style={{ color: "#EF4444" }}>*</Text></Text>
              <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrHouse} onChangeText={setAddrHouse} placeholder="e.g. Flat 4B, Block A" placeholderTextColor={colors.mutedForeground} returnKeyType="next" />

              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>Apartment / Road / Area <Text style={{ color: "#EF4444" }}>*</Text></Text>
              <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrStreet} onChangeText={setAddrStreet} placeholder="e.g. Green Valley Apartments, MG Road" placeholderTextColor={colors.mutedForeground} returnKeyType="next" />

              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>Landmark <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>(optional)</Text></Text>
              <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrLandmark} onChangeText={setAddrLandmark} placeholder="e.g. Near HDFC Bank" placeholderTextColor={colors.mutedForeground} returnKeyType="next" />

              <View style={styles.addrRowFields}>
                <View style={{ flex: 3 }}>
                  <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>City <Text style={{ color: "#EF4444" }}>*</Text></Text>
                  <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrCity} onChangeText={setAddrCity} placeholder="Bangalore" placeholderTextColor={colors.mutedForeground} returnKeyType="next" />
                </View>
                <View style={{ width: 10 }} />
                <View style={{ flex: 2 }}>
                  <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>Pincode <Text style={{ color: "#EF4444" }}>*</Text></Text>
                  <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrPincode} onChangeText={setAddrPincode} placeholder="560001" placeholderTextColor={colors.mutedForeground} keyboardType="numeric" maxLength={6} returnKeyType="next" />
                </View>
              </View>

              <Text style={[styles.addrFieldLabel, { color: colors.mutedForeground }]}>State <Text style={{ color: "#EF4444" }}>*</Text></Text>
              <TextInput style={[styles.addrField, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} value={addrState} onChangeText={setAddrState} placeholder="Karnataka" placeholderTextColor={colors.mutedForeground} returnKeyType="done" />

              <Pressable onPress={saveAddress} style={[styles.saveBtn, { backgroundColor: colors.primary, marginTop: 16, flexDirection: "row", gap: 8 }]}>
                <Feather name="map-pin" size={16} color="#fff" />
                <Text style={styles.saveBtnText}>Save {addrType} Address</Text>
              </Pressable>
              <Pressable onPress={() => setShowAddressModal(false)} style={styles.cancelBtn}>
                <Text style={[styles.cancelBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
              </Pressable>
              <View style={{ height: 28 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Rate the App Modal */}
      <Modal visible={showRateModal} animationType="fade" transparent>
        <View style={styles.confirmOverlay}>
          <View style={[styles.confirmSheet, { backgroundColor: colors.card }]}>
            {ratingDone ? (
              <>
                <Text style={{ fontSize: 52 }}>🎉</Text>
                <Text style={[styles.confirmTitle, { color: colors.foreground }]}>Thank You!</Text>
                <Text style={[styles.confirmDesc, { color: colors.mutedForeground }]}>
                  Your feedback means the world to us. We'll keep making Zappy better for you!
                </Text>
                <Pressable
                  onPress={() => setShowRateModal(false)}
                  style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.confirmBtnText}>Close</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={{ fontSize: 52 }}>⭐</Text>
                <Text style={[styles.confirmTitle, { color: colors.foreground }]}>Rate Zappy</Text>
                <Text style={[styles.confirmDesc, { color: colors.mutedForeground }]}>
                  How would you rate your experience with Zappy?
                </Text>
                <View style={{ flexDirection: "row", gap: 10, marginBottom: 8 }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Pressable
                      key={star}
                      onPress={() => {
                        setRatingStars(star);
                        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }}
                    >
                      <Text style={{ fontSize: 36 }}>{star <= ratingStars ? "⭐" : "☆"}</Text>
                    </Pressable>
                  ))}
                </View>
                {ratingStars > 0 && (
                  <Text style={[{ fontSize: 14, fontFamily: "Inter_500Medium", marginBottom: 4 }, { color: colors.mutedForeground }]}>
                    {ratingStars === 5 ? "Excellent! 🚀" : ratingStars === 4 ? "Great! 😊" : ratingStars === 3 ? "Good 👍" : ratingStars === 2 ? "Fair 🤔" : "Poor 😔"}
                  </Text>
                )}
                <Pressable
                  onPress={() => {
                    if (ratingStars === 0) return;
                    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    setRatingDone(true);
                  }}
                  style={[styles.confirmBtn, { backgroundColor: ratingStars > 0 ? colors.primary : colors.muted, marginTop: 8 }]}
                >
                  <Text style={[styles.confirmBtnText, { color: ratingStars > 0 ? "#fff" : colors.mutedForeground }]}>
                    Submit Rating
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setShowRateModal(false)}
                  style={[styles.cancelConfirmBtn, { backgroundColor: colors.muted }]}
                >
                  <Text style={[styles.cancelConfirmText, { color: colors.foreground }]}>Cancel</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal visible={showEditModal} animationType="slide" transparent onRequestClose={() => setShowEditModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />
            <View style={[styles.modalHero, { backgroundColor: colors.primary }]}>
              <Text style={styles.modalHeroTitle}>Edit Profile</Text>
              <Text style={styles.modalHeroSub}>Update your name and email</Text>
            </View>
            <View style={styles.modalBody}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Your Details</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Full name *"
                placeholderTextColor={colors.mutedForeground}
                value={editName}
                onChangeText={setEditName}
                autoCapitalize="words"
              />
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Email (optional)"
                placeholderTextColor={colors.mutedForeground}
                value={editEmail}
                onChangeText={setEditEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Pressable
                onPress={saveProfile}
                disabled={editLoading}
                style={[styles.loginSubmitBtn, { backgroundColor: editLoading ? colors.mutedForeground : colors.primary }]}
              >
                <Text style={styles.loginSubmitText}>{editLoading ? "Saving..." : "Save Changes"}</Text>
              </Pressable>
              <Pressable onPress={() => setShowEditModal(false)} style={[styles.cancelConfirmBtn, { backgroundColor: colors.muted }]}>
                <Text style={[styles.cancelConfirmText, { color: colors.foreground }]}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Auth Modal */}
      <Modal visible={showAuthModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />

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
                  {mode === "login" ? t("dontHaveAccount") : t("alreadyHaveAccount")}
                  <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold" }}>
                    {mode === "login" ? t("signUp") : t("login")}
                  </Text>
                </Text>
              </Pressable>

              <Pressable onPress={() => setShowAuthModal(false)} style={styles.cancelBtn}>
                <Text style={[styles.cancelBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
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
  editProfileBtn: { width: 26, height: 26, borderRadius: 13, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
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
  confirmOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 24 },
  confirmSheet: { borderRadius: 20, padding: 24, alignItems: "center", width: "100%", maxWidth: 340 },
  confirmIcon: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  confirmTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 8 },
  confirmDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22, marginBottom: 20 },
  confirmBtn: { width: "100%", borderRadius: 12, paddingVertical: 14, alignItems: "center", marginBottom: 10 },
  confirmBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cancelConfirmBtn: { width: "100%", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  cancelConfirmText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: "hidden", maxHeight: "92%" },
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
  cancelBtnText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  addrSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "93%", overflow: "hidden" },
  addrHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  addrTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  addrSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  addrCloseBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  addrScroll: { paddingHorizontal: 20 },
  addrFieldLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 0.3, marginTop: 14, marginBottom: 6 },
  addrField: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontFamily: "Inter_400Regular" },
  addrRowFields: { flexDirection: "row", alignItems: "flex-start" },
  addrTypeRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  addrTypeChip: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 8 },
  addrTypeLabel: { fontSize: 13 },
  langToggle: { flexDirection: "row", gap: 6 },
  langBtn: { borderRadius: 8, borderWidth: 1.5, paddingHorizontal: 10, paddingVertical: 5 },
  langBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  saveBtn: { borderRadius: 10, paddingVertical: 14, alignItems: "center", marginBottom: 8 },
  saveBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },

  /* ── Zappy Coins ── */
  coinsCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
  },
  coinsCardTop: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  coinsBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  coinsAmount: { fontSize: 20, fontFamily: "Inter_700Bold" },
  tierPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  tierPillText: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold", textTransform: "uppercase" },
  coinsEarnRate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  progressTrack: { height: 6, borderRadius: 3, marginBottom: 6, overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },
  progressLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
