import { Stack, useRouter } from "expo-router";
import { useState } from "react";

import { Screen } from "@/components/ui";
import {
    BuildForm,
    BuildValidationError,
    type BuildValidationErrors,
    type SaveBuildRequest,
    useBuildsService,
} from "@/features/builds";
import { useTranslation } from "@/i18n/useTranslation";

const EMPTY_BUILD: SaveBuildRequest = {
    name: "",
    keyboardModel: "",
    notes: null,
};

export default function NewBuildScreen() {
    const router = useRouter();
    const { t } = useTranslation();
    const buildsService = useBuildsService();

    const [errors, setErrors] =
        useState<BuildValidationErrors>({});
    const [saveError, setSaveError] =
        useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    async function handleSave(
        request: SaveBuildRequest,
    ) {
        if (isSaving) {
            return;
        }

        setIsSaving(true);
        setErrors({});
        setSaveError(null);

        try {
            await buildsService.create(request);
            router.back();
        } catch (error) {
            if (error instanceof BuildValidationError) {
                setErrors(error.errors);
            } else {
                setSaveError(
                    t("builds.newBuild.saveError"),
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
                    title: t("builds.newBuild.title"),
                }}
            />

            <Screen keyboardShouldPersistTaps="handled">
                <BuildForm
                    initialValues={EMPTY_BUILD}
                    submitLabel={t("builds.newBuild.create")}
                    submittingLabel={t("common.saving")}
                    isSubmitting={isSaving}
                    errors={errors}
                    formError={saveError}
                    onSubmit={handleSave}
                />
            </Screen>
        </>
    );
}