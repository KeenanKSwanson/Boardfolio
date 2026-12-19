import {
    Stack,
    useLocalSearchParams,
    useRouter,
} from "expo-router";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    Button,
    Card,
    Screen,
} from "@/components/ui";

import { useBuild, useBuildsService } from "@/features/builds";
import { useTranslation } from "@/i18n/useTranslation";
import { useAppTheme } from "@/theme";

import { useState } from "react";

import {
    ConfirmDialog,
} from "@/components/confirm-dialog";

export default function BuildDetailsScreen() {
    const router = useRouter();
    const theme = useAppTheme();
    const { t } = useTranslation();

    const parameters = useLocalSearchParams<{
        id?: string | string[];
    }>();

    const buildId = Array.isArray(parameters.id)
        ? parameters.id[0]
        : parameters.id;

    const {
        build,
        isLoading,
        error,
        reload,
    } = useBuild(buildId);

    const buildsService = useBuildsService();

    const [isDeleteDialogVisible, setDeleteDialogVisible] =
        useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] =
        useState<string | null>(null);

    const headerTitle =
        build?.name ?? t("builds.detail.title");

    async function handleDelete() {
        if (!build || isDeleting) {
            return;
        }

        setIsDeleting(true);
        setDeleteError(null);

        try {
            await buildsService.deleteBuild(build.id);

            setDeleteDialogVisible(false);
            router.replace("/");
        } catch {
            setDeleteDialogVisible(false);
            setDeleteError(
                t("builds.deleteBuild.error"),
            );
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <>
            <Stack.Screen
                options={{
                    title: headerTitle,
                    headerShadowVisible: false,
                    headerStyle: {
                        backgroundColor: theme.background,
                    },
                    headerTintColor: theme.text,
                }}
            />

            <Screen>
                {isLoading ? (
                    <View style={styles.state}>
                        <ActivityIndicator color={theme.accent} />

                        <Text
                            style={[
                                styles.stateMessage,
                                { color: theme.textMuted },
                            ]}
                        >
                            {t("builds.detail.loading")}
                        </Text>
                    </View>
                ) : error ? (
                    <View style={styles.state}>
                        <Text
                            style={[
                                styles.stateTitle,
                                { color: theme.text },
                            ]}
                        >
                            {t("builds.detail.loadErrorTitle")}
                        </Text>

                        <Text
                            style={[
                                styles.stateMessage,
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
                                styles.stateTitle,
                                { color: theme.text },
                            ]}
                        >
                            {t("builds.detail.notFoundTitle")}
                        </Text>

                        <Text
                            style={[
                                styles.stateMessage,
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
                    <>
                        <Text
                            style={[
                                styles.buildName,
                                { color: theme.text },
                            ]}
                        >
                            {build.name}
                        </Text>

                        <Card>
                            <Text
                                style={[
                                    styles.label,
                                    { color: theme.textMuted },
                                ]}
                            >
                                {t("builds.detail.modelLabel")}
                            </Text>

                            <Text
                                style={[
                                    styles.value,
                                    { color: theme.text },
                                ]}
                            >
                                {build.keyboardModel}
                            </Text>
                        </Card>

                        <Card>
                            <Text
                                style={[
                                    styles.label,
                                    { color: theme.textMuted },
                                ]}
                            >
                                {t("builds.detail.notesLabel")}
                            </Text>

                            <Text
                                style={[
                                    styles.notes,
                                    {
                                        color: build.notes
                                            ? theme.text
                                            : theme.textMuted,
                                    },
                                ]}
                            >
                                {build.notes ??
                                    t("builds.detail.noNotes")}
                            </Text>
                        </Card>

                        <Button
                            label={t("builds.editBuild.action")}
                            onPress={() =>
                                router.push({
                                    pathname: "/builds/[id]/edit-build",
                                    params: { id: build.id },
                                })
                            }
                        />

                        <Button
                            label={t("builds.deleteBuild.action")}
                            variant="danger"
                            onPress={() => {
                                setDeleteError(null);
                                setDeleteDialogVisible(true);
                            }}
                        />

                        {deleteError ? (
                            <Text
                                style={[
                                    styles.deleteError,
                                    { color: theme.danger },
                                ]}
                            >
                                {deleteError}
                            </Text>
                        ) : null}

                        <ConfirmDialog
                            visible={isDeleteDialogVisible}
                            title={t("builds.deleteBuild.title")}
                            message={t("builds.deleteBuild.message", {
                                name: build.name,
                            })}
                            cancelLabel={t("common.cancel")}
                            confirmLabel={
                                isDeleting
                                    ? t("builds.deleteBuild.deleting")
                                    : t("builds.deleteBuild.confirm")
                            }
                            isConfirming={isDeleting}
                            onCancel={() => setDeleteDialogVisible(false)}
                            onConfirm={() => void handleDelete()}
                        />
                    </>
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
    stateTitle: {
        fontSize: 22,
        fontWeight: "800",
        textAlign: "center",
    },
    stateMessage: {
        maxWidth: 480,
        fontSize: 15,
        lineHeight: 22,
        textAlign: "center",
    },
    buildName: {
        fontSize: 30,
        fontWeight: "800",
        letterSpacing: -0.7,
    },
    label: {
        marginBottom: 8,
        fontSize: 13,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.8,
    },
    value: {
        fontSize: 18,
        fontWeight: "700",
    },
    notes: {
        fontSize: 16,
        lineHeight: 24,
    },
    deleteError: {
        fontSize: 14,
        lineHeight: 20,
        textAlign: "center",
    },
});