import { Link, Stack } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useTranslation } from "@/i18n/useTranslation";
import { useAppTheme } from "@/theme";

export default function NotFoundScreen() {
  const theme = useAppTheme();
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen
        options={{
          title: t("notFound.headerTitle"),
          headerStyle: {
            backgroundColor: theme.background,
          },
          headerTintColor: theme.text,
        }}
      />

      <View
        style={[
          styles.container,
          { backgroundColor: theme.background },
        ]}
      >
        <Text style={[styles.title, { color: theme.text }]}>
          {t("notFound.title")}
        </Text>

        <Text
          style={[
            styles.message,
            { color: theme.textMuted },
          ]}
        >
          {t("notFound.message")}
        </Text>

        <Link href="/" asChild>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: theme.accent,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.buttonText,
                { color: theme.onAccent },
              ]}
            >
              {t("notFound.returnHome")}
            </Text>
          </Pressable>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    textAlign: "center",
  },
  button: {
    minHeight: 48,
    justifyContent: "center",
    borderRadius: 14,
    marginTop: 12,
    paddingHorizontal: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
