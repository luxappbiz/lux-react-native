import React, { useState, useEffect } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { Dialog, RadioButton } from 'react-native-paper';
import { ModernText } from './ModernText';
import { ModernButton } from './ModernButton';
import { LIGHT_THEME, DARK_THEME } from '@/constants/Colors';

interface SelectOption {
  label: string;
  value: any;
}

interface SelectOptionsDialogProps {
  visible: boolean;
  title: string;
  options: SelectOption[];
  defaultSelected?: any;
  onConfirm: (selected: any) => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
}

export default function SelectOptionsDialog({
  visible,
  title,
  options,
  defaultSelected,
  onConfirm,
  onCancel,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
}: SelectOptionsDialogProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? DARK_THEME : LIGHT_THEME;

  const [selected, setSelected] = useState(defaultSelected);

  useEffect(() => {
    setSelected(defaultSelected);
  }, [defaultSelected, visible]);

  function confirmHandler() {
    onConfirm(selected);
  }

  return (
    <Dialog
      visible={visible}
      onDismiss={onCancel}
      style={{
        backgroundColor: theme.surface,
      }}
    >
      <Dialog.Title
        style={{
          color: theme.onSurface,
          fontSize: 24,
          fontWeight: '600',
        }}
      >
        {title}
      </Dialog.Title>

      <Dialog.Content>
        {options && options.length > 0 && (
          <RadioButton.Group
            onValueChange={(value) => setSelected(value)}
            value={selected}
          >
            {options.map((option, index) => (
              <RadioButton.Item
                key={`${option.value}-${index}`}
                label={option.label}
                value={option.value}
                color={isDark ? 'rgb(79, 216, 235)' : 'rgb(0, 104, 116)'}
                labelStyle={{
                  color: theme.onSurface,
                  fontSize: 14,
                  fontWeight: '500',
                }}
                style={{
                  paddingVertical: 8,
                  backgroundColor: 'transparent',
                }}
              />
            ))}
          </RadioButton.Group>
        )}
      </Dialog.Content>

      <Dialog.Actions
        style={{
          paddingHorizontal: 16,
          paddingBottom: 16,
          gap: 12,
          justifyContent: 'flex-end',
        }}
      >
        <ModernButton
          label={cancelLabel}
          onPress={onCancel}
          variant="outline"
          size="medium"
        />
        <ModernButton
          label={confirmLabel}
          onPress={confirmHandler}
          variant="primary"
          size="medium"
        />
      </Dialog.Actions>
    </Dialog>
  );
}

const styles = StyleSheet.create({});
