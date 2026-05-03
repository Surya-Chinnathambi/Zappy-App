import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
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

const SEARCH_SHADOW = Platform.OS === "web"
  ? { boxShadow: "0 1px 4px rgba(0,0,0,0.07)" } as any
  : {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    };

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

  return (
    <View style={[styles.container, SEARCH_SHADOW]}>
      <Feather name="search" size={17} color="#878787" />
      <TextInput
        style={[styles.input, { color: colors.foreground }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999"
        autoFocus={autoFocus}
        returnKeyType="search"
        autoCorrect={false}
        onFocus={onFocus}
        onBlur={onBlur}
      />
      {value.length > 0 && (
        <Feather
          name="x-circle"
          size={17}
          color="#999"
          onPress={onClear || (() => onChangeText(""))}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
});
