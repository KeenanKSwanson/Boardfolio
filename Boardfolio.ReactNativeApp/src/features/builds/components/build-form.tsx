import { useState } from "react";
import {
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    Button,
    Field,
} from "@/components/ui";
import type { TranslationKey } from "@/i18n/i18n";
import { useTranslation } from "@/i18n/useTranslation";
import { useAppTheme } from "@/theme";

import type {
    BuildValidationErrorCode,
    BuildValidationErrors,
} from "../buildsService";
import type { SaveBuildRequest } from "../buildTypes";

const validationTranslationKeys = {
    nameRequired: "builds.validation.nameRequired",
    nameTooLong: "builds.validation.nameTooLong",
    modelRequired: "builds.validation.modelRequired",
    modelTooLong: "builds.validation.modelTooLong",
    notesTooLong: "builds.validation.notesTooLong",
} as const satisfies Record<
    BuildValidationErrorCode,
    TranslationKey
>;

export type BuildFormProps = {
    initialValues: SaveBuildRequest;
    submitLabel: string;
    submittingLabel: string;
    isSubmitting: boolean;
    errors: BuildValidationErrors;
    formError: string | null;
    onSubmit(
        request: SaveBuildRequest,
    ): void | Promise<void>;
};

export function BuildForm({
    initialValues,
    submitLabel,
    submittingLabel,
    isSubmitting,
    errors,
    formError,
    onSubmit,
}: BuildFormProps) {
    const theme = useAppTheme();
    const { t } = useTranslation();

    const [name, setName] = useState(
        initialValues.name,
    );
    const [keyboardModel, setKeyboardModel] = useState(
        initialValues.keyboardModel,
    );
    const [notes, setNotes] = useState(
        initialValues.notes ?? "",
    );

    function validationMessage(
        errorCode: BuildValidationErrorCode | undefined,
    ): string | undefined {
        return errorCode
            ? t(validationTranslationKeys[errorCode])
            : undefined;
    }

    function handleSubmit() {
        if (isSubmitting) {
            return;
        }

        void onSubmit({
            name,
            keyboardModel,
            notes,
        });
    }

    return (
        <View style={styles.form}>
            <Field
                label={t("builds.form.nameLabel")}
                placeholder={t(
                    "builds.form.namePlaceholder",
                )}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                error={validationMessage(errors.name)}
            />

            <Field
                label={t("builds.form.modelLabel")}
                placeholder={t(
                    "builds.form.modelPlaceholder",
                )}
                value={keyboardModel}
                onChangeText={setKeyboardModel}
                autoCapitalize="words"
                error={validationMessage(
                    errors.keyboardModel,
                )}
            />

            <Field
                label={t("builds.form.notesLabel")}
                placeholder={t(
                    "builds.form.notesPlaceholder",
                )}
                value={notes}
                onChangeText={setNotes}
                autoCapitalize="sentences"
                multiline
                error={validationMessage(errors.notes)}
            />

            {formError ? (
                <Text
                    style={[
                        styles.formError,
                        { color: theme.danger },
                    ]}
                >
                    {formError}
                </Text>
            ) : null}

            <Button
                label={
                    isSubmitting
                        ? submittingLabel
                        : submitLabel
                }
                disabled={isSubmitting}
                onPress={handleSubmit}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    form: {
        gap: 22,
    },
    formError: {
        fontSize: 14,
        textAlign: "center",
    },
});
