import {
  Stack,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Button,
  Screen,
} from "@/components/ui";
import {
  BuildForm,
  BuildValidationError,
  type BuildValidationErrors,
  type SaveBuildRequest,
  useBuild,
  useBuildsService,
} from "@/features/builds";
import { useTranslation } from "@/i18n/useTranslation";
import { useAppTheme } from "@/theme";

export default function EditBuildScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { t } = useTranslation();
  const buildsService = useBuildsService();

  const parameters = useLocalSearchParams<{
    id?: string | string[];
  }>();

  const buildId = Array.isArray(parameters.id)
    ? parameters.id[0]
    : parameters.id;

  const {
    build,
    isLoading,
    error: loadError,
    reload,
  } = useBuild(buildId);

  const [errors, setErrors] =
    useState<BuildValidationErrors>({});
  const [saveError, setSaveError] =
    useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave(
    request: SaveBuildRequest,
  ) {
    if (!build || isSaving) {
      return;
    }

    setIsSaving(true);
    setErrors({});
    setSaveError(null);

    try {
      await buildsService.update(build.id, request);
      router.back();
    } catch (error) {
      if (error instanceof BuildValidationError) {
        setErrors(error.errors);
      } else {
        setSaveError(
          t("builds.editBuild.saveError"),
        );
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: t("builds.editBuild.title"),
        }}
      />

      <Screen keyboardShouldPersistTaps="handled">
        {isLoading ? (
          <View style={styles.state}>
            <ActivityIndicator color={theme.accent} />

            <Text
              style={[
                styles.message,
                { color: theme.textMuted },
              ]}
            >
              {t("builds.detail.loading")}
            </Text>
          </View>
        ) : loadError ? (
          <View style={styles.state}>
            <Text
              style={[
                styles.title,
                { color: theme.text },
              ]}
            >
              {t("builds.detail.loadErrorTitle")}
            </Text>

            <Text
              style={[
                styles.message,
                { color: theme.textMuted },
              ]}
            >
              {t("builds.detail.loadErrorMessage")}
            </Text>

            <Button
              label={t("common.tryAgain")}
              onPress={reload}
            />
          </View>
        ) : !build ? (
          <View style={styles.state}>
            <Text
              style={[
                styles.title,
                { color: theme.text },
              ]}
            >
              {t("builds.detail.notFoundTitle")}
            </Text>

            <Text
              style={[
                styles.message,
                { color: theme.textMuted },
              ]}
            >
              {t("builds.detail.notFoundMessage")}
            </Text>

            <Button
              label={t("notFound.returnHome")}
              onPress={() => router.replace("/")}
            />
          </View>
        ) : (
          <BuildForm
            key={build.id}
            initialValues={{
              name: build.name,
              keyboardModel: build.keyboardModel,
              notes: build.notes,
            }}
            submitLabel={t("builds.editBuild.save")}
            submittingLabel={t("common.saving")}
            isSubmitting={isSaving}
            errors={errors}
            formError={saveError}
            onSubmit={handleSave}
          />
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  state: {
    alignItems: "center",
    gap: 14,
    paddingVertical: 48,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
  },
  message: {
    maxWidth: 480,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
});