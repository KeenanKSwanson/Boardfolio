import { useColorScheme } from "react-native";

const shared = {
    accent: "#18E39B",
    accentPressed: "#0FCB88",
    radiusSmall: 12,
    radiusMedium: 18,
    radiusLarge: 28
} as const;

export const lightTheme = {
    ...shared,
    isDark: false,
    background: "#F3F8F5",
    surface: "#FFFFFF",
    surfaceRaised: "#E8F3ED",
    text: "#0A1712",
    textMuted: "#5B6F66",
    border: "#D6E5DD",
    accentSoft: "#D7F9EB",
    accentText: "#006747",
    onAccent: "#062117",
    danger: "#B42318",
    onDanger: "#FFFFFF",
} as const;

export const darkTheme = {
  ...shared,
  isDark: true,
  background: "#07100D",
  surface: "#0E1B16",
  surfaceRaised: "#14271F",
  text: "#F0FBF6",
  textMuted: "#9BB0A6",
  border: "#203B31",
  accentSoft: "#103B2D",
  accentText: "#63F5BD",
  onAccent: "#052117",
  danger: "#FF8A80",
  onDanger: "#2A0503"
} as const;

export type AppTheme = typeof lightTheme | typeof darkTheme;

export function useAppTheme(): AppTheme {
  return useColorScheme() === "dark" ? darkTheme : lightTheme;
}