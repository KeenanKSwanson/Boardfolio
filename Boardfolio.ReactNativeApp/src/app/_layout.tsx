import * as SystemUI from "expo-system-ui";
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
} from "expo-router";
import { useEffect, useMemo } from "react";
import { Appearance } from "react-native";

import { BuildsProvider } from "@/features/builds";
import {
  darkTheme,
  lightTheme,
  useAppTheme,
} from "@/theme";

const initialTheme =
  Appearance.getColorScheme() === "dark"
    ? darkTheme
    : lightTheme;

void SystemUI.setBackgroundColorAsync(
  initialTheme.background,
);

export default function RootLayout() {
  const theme = useAppTheme();

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(
      theme.background,
    );
  }, [theme.background]);

  const navigationTheme = useMemo(() => {
    const baseTheme = theme.isDark
      ? DarkTheme
      : DefaultTheme;

    return {
      ...baseTheme,
      colors: {
        ...baseTheme.colors,
        primary: theme.accent,
        background: theme.background,
        card: theme.background,
        text: theme.text,
        border: theme.border,
        notification: theme.danger,
      },
    };
  }, [theme]);

  return (
    <ThemeProvider value={navigationTheme}>
      <BuildsProvider accountId={null}>
        <Stack
          screenOptions={{
            contentStyle: {
              backgroundColor: theme.background,
            },
            headerStyle: {
              backgroundColor: theme.background,
            },
            headerTintColor: theme.text,
            headerShadowVisible: false,
          }}
        />
      </BuildsProvider>
    </ThemeProvider>
  );
}