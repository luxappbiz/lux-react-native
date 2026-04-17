import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Modal, useColorScheme, Pressable } from 'react-native';
import { ModernView } from './ModernView';
import { ModernText } from './ModernText';
import { ModernButton } from './ModernButton';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LIGHT_THEME, DARK_THEME } from '@/constants/Colors';

interface SelectOption {
  label: string;
  value: any;
}

interface SelectOptionsModalProps {
  visible: boolean;
  text?: string;
  title?: string;
  options: SelectOption[];
  defaultSelected?: any;
  onConfirm: (selected: any) => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
}

export default function SelectOptionsModal({
  visible,
  text,
  title,
  options,
  defaultSelected,
  onConfirm,
  onCancel,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
}: SelectOptionsModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? DARK_THEME : LIGHT_THEME;

  const [selected, setSelected] = useState(defaultSelected);

  useEffect(() => {
    setSelected(defaultSelected);
  }, [defaultSelected, visible]);

  const handleSelect = (value: any) => {
    setSelected(value);
  };

  function confirmHandler() {
    onConfirm(selected);
  }

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onCancel}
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
            >
              {title}
            </ModernText>
          )}

          {/* Message (optional) */}
          {text && (
            <ModernText
              variant="bodyMedium"
              color="onSurface"
              style={{ marginBottom: 20 }}
            >
              {text}
            </ModernText>
          )}

          {/* Options List */}
          {options && options.length > 0 && (
            <View style={styles.optionsContainer}>
              {options.map((option, index) => {
                const isSelected = option.value === selected;
                return (
                  <Pressable
                    key={`${option.value}-${index}`}
                    style={[
                      styles.optionItem,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? 'rgba(79, 216, 235, 0.1)'
                            : 'rgba(0, 104, 116, 0.1)'
                          : 'transparent',
                        borderColor: isSelected
                          ? isDark
                            ? 'rgb(79, 216, 235)'
                            : 'rgb(0, 104, 116)'
                          : isDark
                            ? 'rgb(83, 67, 65)'
                            : 'rgb(245, 221, 218)',
                      },
                    ]}
                    onPress={() => handleSelect(option.value)}
                  >
                    {/* Radio Button Indicator */}
                    <View
                      style={[
                        styles.radioButton,
                        {
                          borderColor: isSelected
                            ? isDark
                              ? 'rgb(79, 216, 235)'
                              : 'rgb(0, 104, 116)'
                            : isDark
                              ? 'rgb(160, 140, 137)'
                              : 'rgb(133, 115, 112)',
                          backgroundColor: isSelected
                            ? isDark
                              ? 'rgb(79, 216, 235)'
                              : 'rgb(0, 104, 116)'
                            : 'transparent',
                        },
                      ]}
                    >
                      {isSelected && (
                        <MaterialCommunityIcons
                          name="check"
                          size={16}
                          color={isDark ? 'rgb(0, 54, 61)' : 'rgb(255, 255, 255)'}
                        />
                      )}
                    </View>

                    {/* Label */}
                    <ModernText
                      variant="bodyMedium"
                      color="onSurface"
                      style={styles.optionLabel}
                    >
                      {option.label}
                    </ModernText>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <View style={styles.button}>
              <ModernButton
                label={cancelLabel}
                onPress={onCancel}
                variant="outline"
                size="medium"
                fullWidth
              />
            </View>
            <View style={styles.button}>
              <ModernButton
                label={confirmLabel}
                onPress={confirmHandler}
                variant="primary"
                size="medium"
                fullWidth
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
    maxHeight: '80%',
  },
  optionsContainer: {
    marginBottom: 24,
    gap: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionLabel: {
    flex: 1,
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

