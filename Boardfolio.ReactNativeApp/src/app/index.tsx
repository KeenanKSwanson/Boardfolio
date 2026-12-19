import { Stack, useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  type BuildSyncStatus,
  useBuilds,
} from "@/features/builds";
import type { TranslationKey } from "@/i18n/i18n";
import { useTranslation } from "@/i18n/useTranslation";
import { useAppTheme } from "@/theme";

const syncStatusTranslationKeys = {
  "local-only": "builds.status.localOnly",
  pending: "builds.status.pending",
  synced: "builds.status.synced",
  failed: "builds.status.failed",
} as const satisfies Record<BuildSyncStatus, TranslationKey>;

export default function Index() {
  const router = useRouter();
  const theme = useAppTheme();
  const { t } = useTranslation();

  const {
    builds,
    isLoading,
    error,
    reload,
  } = useBuilds();

  return (
    <>
      <Stack.Screen
        options={{
          title: t("common.appName"),
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: theme.background,
          },
          headerTintColor: theme.text,
        }}
      />

      {isLoading ? (
        <View
          style={[
            styles.centered,
            { backgroundColor: theme.background },
          ]}
        >
          <ActivityIndicator color={theme.accent} />
          <Text
            style={[
              styles.statusText,
              { color: theme.textMuted },
            ]}
          >
            {t("builds.list.loading")}
          </Text>
        </View>
      ) : error ? (
        <View
          style={[
            styles.centered,
            { backgroundColor: theme.background },
          ]}
        >
          <Text
            style={[
              styles.errorTitle,
              { color: theme.text },
            ]}
          >
            {t("builds.list.loadError")}
          </Text>

          <Text
            style={[
              styles.statusText,
              { color: theme.textMuted },
            ]}
          >
            {t("builds.list.loadErrorMessage")}
          </Text>

          <Pressable
            onPress={reload}
            style={[
              styles.primaryButton,
              { backgroundColor: theme.accent },
            ]}
          >
            <Text
              style={[
                styles.primaryButtonText,
                { color: theme.onAccent },
              ]}
            >
              {t("common.tryAgain")}
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={builds}
          keyExtractor={(build) => build.id}
          style={{
            backgroundColor: theme.background,
          }}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.headingGroup}>
                <Text
                  style={[
                    styles.heading,
                    { color: theme.text },
                  ]}
                >
                  {t("builds.list.title")}
                </Text>

                <Text
                  style={[
                    styles.subtitle,
                    { color: theme.textMuted },
                  ]}
                >
                  {t("builds.list.subtitle")}
                </Text>
              </View>

              <Pressable
                onPress={() =>
                  router.push("/builds/new-build")
                }
                style={({ pressed }) => [
                  styles.primaryButton,
                  {
                    backgroundColor: theme.accent,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.primaryButtonText,
                    { color: theme.onAccent },
                  ]}
                >
                  {t("builds.list.newBuildAction")}
                </Text>
              </Pressable>
            </View>
          }
          ListEmptyComponent={
            <View
              style={[
                styles.emptyCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.emptyTitle,
                  { color: theme.text },
                ]}
              >
                {t("builds.list.emptyTitle")}
              </Text>

              <Text
                style={[
                  styles.emptyText,
                  { color: theme.textMuted },
                ]}
              >
                {t("builds.list.emptyMessage")}
              </Text>
            </View>
          }
          ItemSeparatorComponent={() => (
            <View style={styles.separator} />
          )}
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/builds/[id]",
                  params: { id: item.id },
                })
              }
              style={({ pressed }) => [
                styles.buildCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <View style={styles.buildCardHeader}>
                <Text
                  style={[
                    styles.buildName,
                    { color: theme.text },
                  ]}
                >
                  {item.name}
                </Text>

                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        theme.accentSoft,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
                      { color: theme.accentText },
                    ]}
                  >
                    {t(
                      syncStatusTranslationKeys[
                        item.syncStatus
                      ],
                    )}
                  </Text>
                </View>
              </View>

              <Text
                style={[
                  styles.keyboardModel,
                  { color: theme.textMuted },
                ]}
              >
                {item.keyboardModel}
              </Text>
            </Pressable>
          )}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    padding: 24,
  },
  listContent: {
    width: "100%",
    maxWidth: 900,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 48,
  },
  header: {
    gap: 20,
    marginBottom: 24,
  },
  headingGroup: {
    gap: 6,
  },
  heading: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
  },
  primaryButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingHorizontal: 20,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 20,
    alignItems: "center",
    gap: 10,
    padding: 28,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
  },
  emptyText: {
    maxWidth: 480,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  buildCard: {
    borderWidth: 1,
    borderRadius: 18,
    gap: 8,
    padding: 18,
  },
  buildCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  buildName: {
    flex: 1,
    fontSize: 19,
    fontWeight: "800",
  },
  keyboardModel: {
    fontSize: 15,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  separator: {
    height: 12,
  },
  statusText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
});
