
import React from 'react';
import { StyleSheet, View, Modal, useColorScheme, Pressable } from 'react-native';
import { ModernView } from './ModernView';
import { ModernText } from './ModernText';
import { ModernButton } from './ModernButton';
import { LIGHT_THEME, DARK_THEME } from '@/constants/Colors';

interface ConfirmModalProps {
  visible: boolean;
  text: string;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  testID?: string;
}

export default function ConfirmModal({
  visible,
  text,
  onConfirm,
  onCancel,
  title,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  testID,
}: ConfirmModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? DARK_THEME : LIGHT_THEME;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onCancel}
      accessibilityViewIsModal={true}
      testID={testID}
    >
      {/* Backdrop */}
      <Pressable
        style={[
          styles.backdrop,
          {
            backgroundColor: isDark
              ? 'rgba(0, 0, 0, 0.7)'
              : 'rgba(0, 0, 0, 0.4)',
          },
        ]}
        onPress={onCancel}
        accessibilityLabel="Close dialog"
        accessibilityRole="button"
      />

      <View style={styles.centeredView}>
        <ModernView
          variant="surface"
          rounded="lg"
          padding={24}
          shadow={true}
          style={styles.modalView}
        >
          {/* Title (optional) */}
          {title && (
            <ModernText
              variant="headlineSmall"
              weight="semibold"
              style={{ marginBottom: 16 }}
              accessibilityRole="header"
            >
              {title}
            </ModernText>
          )}

          {/* Message */}
          <ModernText
            variant="bodyMedium"
            color="onSurface"
            align="center"
            style={{ marginBottom: 24 }}
          >
            {text}
          </ModernText>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <View style={styles.button}>
              <ModernButton
                label={cancelLabel}
                onPress={onCancel}
                variant="outline"
                size="medium"
                fullWidth
                testID="confirm-modal-cancel"
              />
            </View>
            <View style={styles.button}>
              <ModernButton
                label={confirmLabel}
                onPress={onConfirm}
                variant="primary"
                size="medium"
                fullWidth
                testID="confirm-modal-confirm"
              />
            </View>
          </View>
        </ModernView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalView: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'flex-end',
  },
  button: {
    flex: 1,
    minWidth: 100,
  },
});

