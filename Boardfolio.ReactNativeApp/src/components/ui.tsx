import type { PropsWithChildren, ReactNode } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    type ScrollViewProps,
    type TextInputProps,
    View,
    type ViewStyle,
} from "react-native";

import { useAppTheme } from "@/theme";

type ScreenProps = PropsWithChildren<{
    contentContainerStyle?: ViewStyle;
}> &
    Pick<ScrollViewProps, "keyboardShouldPersistTaps">;

export function Screen({ children, contentContainerStyle, keyboardShouldPersistTaps }: ScreenProps) {
    const theme = useAppTheme();

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={[styles.screenContent, contentContainerStyle]}
            keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        >
            <View style={styles.contentWidth}>{children}</View>
        </ScrollView>
    );
}

export function Card({ children, style }: PropsWithChildren<{ style?: ViewStyle }>) {
    const theme = useAppTheme();

    return (
        <View
            style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
                style,
            ]}
        >
            {children}
        </View>
    );
}

type ButtonProps = {
    label: string;
    onPress: () => void;
    variant?: "primary" | "secondary" | "danger";
    disabled?: boolean;
};

export function Button({ label, onPress, variant = "primary", disabled = false }: ButtonProps) {
    const theme = useAppTheme();
    const backgroundColor =
        variant === "primary"
            ? theme.accent
            : variant === "danger"
                ? theme.danger
                : theme.surfaceRaised;

    const borderColor =
        variant === "primary"
            ? theme.accent
            : variant === "danger"
                ? theme.danger
                : theme.border;

    const labelColor =
        variant === "primary"
            ? theme.onAccent
            : variant === "danger"
                ? theme.onDanger
                : theme.text;

    return (
        <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={onPress}
            style={({ pressed }) => [
                styles.button,
                {
                    backgroundColor: backgroundColor,
                    borderColor: borderColor,
                    opacity: disabled ? 0.45 : pressed ? 0.78 : 1,
                },
            ]}
        >
            <Text style={[styles.buttonLabel, { color: labelColor }]}>
                {label}
            </Text>
        </Pressable>
    );
}

type FieldProps = TextInputProps & {
    label: string;
    hint?: string;
    error?: string;
};

export function Field({
    label,
    hint,
    error,
    multiline,
    ...props
}: FieldProps) {
    const theme = useAppTheme();

    return (
        <View style={styles.fieldGroup}>
            <Text
                style={[
                    styles.fieldLabel,
                    { color: theme.text },
                ]}
            >
                {label}
            </Text>

            <TextInput
                {...props}
                accessibilityLabel={
                    props.accessibilityLabel ?? label
                }
                multiline={multiline}
                placeholderTextColor={theme.textMuted}
                selectionColor={theme.accent}
                style={[
                    styles.field,
                    multiline && styles.multilineField,
                    {
                        backgroundColor: theme.surface,
                        borderColor: error
                            ? theme.danger
                            : theme.border,
                        color: theme.text,
                    },
                    props.style,
                ]}
            />

            {error ? (
                <Text
                    style={[
                        styles.fieldMessage,
                        { color: theme.danger },
                    ]}
                >
                    {error}
                </Text>
            ) : hint ? (
                <Text
                    style={[
                        styles.fieldMessage,
                        { color: theme.textMuted },
                    ]}
                >
                    {hint}
                </Text>
            ) : null}
        </View>
    );
}

export function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
    const theme = useAppTheme();

    return (
        <View style={styles.sectionHeading}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>
            {action}
        </View>
    );
}

const styles = StyleSheet.create({
    screenContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 22,
        paddingBottom: 44,
    },
    contentWidth: {
        width: "100%",
        maxWidth: 880,
        alignSelf: "center",
        gap: 18,
    },
    card: {
        borderWidth: 1,
        borderRadius: 20,
        padding: 20,
    },
    button: {
        minHeight: 50,
        borderRadius: 15,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 20,
    },
    buttonLabel: {
        fontSize: 16,
        fontWeight: "700",
    },
    fieldGroup: {
        gap: 8,
    },
    fieldLabel: {
        fontSize: 14,
        fontWeight: "700",
    },
    field: {
        minHeight: 50,
        borderWidth: 1,
        borderRadius: 14,
        paddingHorizontal: 15,
        fontSize: 16,
    },
    multilineField: {
        minHeight: 120,
        paddingTop: 14,
        textAlignVertical: "top",
    },
    fieldMessage: {
        fontSize: 13,
        lineHeight: 18,
    },
    sectionHeading: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "800",
        letterSpacing: -0.3,
    },
});