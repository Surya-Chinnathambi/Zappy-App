import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { Feather } from "@expo/vector-icons";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { DataProvider } from "@/context/DataContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { RecentlyViewedProvider } from "@/context/RecentlyViewedContext";
import { LoyaltyProvider } from "@/context/LoyaltyContext";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="product/[id]"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="category/[id]"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="order/[id]"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="notifications"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="offers"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="wishlist"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="help-faq"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="contact-us"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="privacy-security"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="terms"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="privacy-policy"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="smart-basket"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="zappy-coins"
        options={{ headerShown: false, presentation: "card" }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    ...Feather.font,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView>
            <KeyboardProvider>
              <LanguageProvider>
                <AuthProvider>
                  <DataProvider>
                    <WishlistProvider>
                      <RecentlyViewedProvider>
                        <LoyaltyProvider>
                          <CartProvider>
                            <RootLayoutNav />
                          </CartProvider>
                        </LoyaltyProvider>
                      </RecentlyViewedProvider>
                    </WishlistProvider>
                  </DataProvider>
                </AuthProvider>
              </LanguageProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
