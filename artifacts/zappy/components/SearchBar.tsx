import { Feather } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onClear?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

const PRIMARY = "#0C831F";

export function SearchBar({
  value,
  onChangeText,
  placeholder = "Search for groceries...",
  autoFocus,
  onClear,
  onFocus,
  onBlur,
}: SearchBarProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const focusAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(focusAnim, {
      toValue: 1,
      duration: 180,
      useNativeDriver: false,
    }).start();
    onFocus?.();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.timing(focusAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: false,
    }).start();
    onBlur?.();
  };

  const animatedBorderColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["rgba(255,255,255,0.92)", PRIMARY],
  });

  const animatedBorderWidth = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1.5, 2.5],
  });

  const webShadow = focused
    ? { boxShadow: `0 0 0 4px rgba(12,131,31,0.18), 0 2px 8px rgba(0,0,0,0.08)` }
    : { boxShadow: "0 1px 4px rgba(0,0,0,0.07)" };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          borderColor: animatedBorderColor,
          borderWidth: animatedBorderWidth,
        },
        Platform.OS === "web" ? (webShadow as any) : undefined,
      ]}
    >
      {/* Search icon — turns green on focus */}
      <View style={[styles.searchIconWrap, focused && styles.searchIconFocused]}>
        <Feather name="search" size={16} color={focused ? PRIMARY : "#888"} />
      </View>

      <TextInput
        style={[styles.input, { color: colors.foreground }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={focused ? "#aaa" : "#bbb"}
        autoFocus={autoFocus}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        onFocus={handleFocus}
        onBlur={handleBlur}
      />

      {/* Right action — clear when typing, mic when empty */}
      {value.length > 0 ? (
        <Pressable
          onPress={onClear || (() => onChangeText(""))}
          style={styles.actionBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <View style={styles.clearCircle}>
            <Feather name="x" size={11} color="#fff" />
          </View>
        </Pressable>
      ) : (
        <Pressable style={styles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <View style={[styles.micBtn, focused && styles.micBtnFocused]}>
            <Feather name="mic" size={15} color={focused ? PRIMARY : "#aaa"} />
          </View>
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  searchIconFocused: {
    backgroundColor: "rgba(12,131,31,0.08)",
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    padding: 0,
  },
  actionBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
  clearCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#bbb",
    alignItems: "center",
    justifyContent: "center",
  },
  micBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  micBtnFocused: {
    backgroundColor: "rgba(12,131,31,0.08)",
  },
});
