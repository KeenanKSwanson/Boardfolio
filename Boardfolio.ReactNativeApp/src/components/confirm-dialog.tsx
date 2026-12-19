import {
    Modal,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useAppTheme } from "@/theme";

import { Button } from "./ui";

export type ConfirmDialogProps = {
    visible: boolean;
    title: string;
    message: string;
    cancelLabel: string;
    confirmLabel: string;
    isConfirming?: boolean;
    onCancel(): void;
    onConfirm(): void;
};

export function ConfirmDialog({
    visible,
    title,
    message,
    cancelLabel,
    confirmLabel,
    isConfirming = false,
    onCancel,
    onConfirm,
}: ConfirmDialogProps) {
    const theme = useAppTheme();

    function handleRequestClose() {
        if (!isConfirming) {
            onCancel();
        }
    }

    return (
        <Modal
            animationType="fade"
            transparent
            visible={visible}
            statusBarTranslucent
            onRequestClose={handleRequestClose}
        >
            <View
                accessibilityViewIsModal
                style={styles.overlay}
            >
                <View
                    style={[
                        styles.dialog,
                        {
                            backgroundColor: theme.surface,
                            borderColor: theme.border,
                        },
                    ]}
                >
                    <Text
                        style={[
                            styles.title,
                            { color: theme.text },
                        ]}
                    >
                        {title}
                    </Text>

                    <Text
                        style={[
                            styles.message,
                            { color: theme.textMuted },
                        ]}
                    >
                        {message}
                    </Text>

                    <View style={styles.actions}>
                        <Button
                            label={cancelLabel}
                            variant="secondary"
                            disabled={isConfirming}
                            onPress={onCancel}
                        />

                        <Button
                            label={confirmLabel}
                            variant="danger"
                            disabled={isConfirming}
                            onPress={onConfirm}
                        />
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        padding: 24,
    },
    dialog: {
        width: "100%",
        maxWidth: 480,
        alignSelf: "center",
        gap: 16,
        borderWidth: 1,
        borderRadius: 20,
        padding: 22,
    },
    title: {
        fontSize: 22,
        fontWeight: "800",
    },
    message: {
        fontSize: 15,
        lineHeight: 22,
    },
    actions: {
        gap: 10,
        marginTop: 4,
    },
});