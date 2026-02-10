import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, useColorScheme, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

interface Tag {
  id: string;
  label: string;
  value: string;
}

interface RecipientTagsInputProps {
  clearInputTrigger?: number;
  placeholder?: string;
  tags: Tag[];
  onTagsChange: (tags: Tag[]) => void;
  onSearchChange?: (searchString: string) => void;
  maxTags?: number;
  disabled?: boolean;
}

export default function RecipientTagsInput({
  placeholder = "Search members...",
  tags,
  onTagsChange,
  onSearchChange,
  maxTags = 10,
  disabled = false,
  clearInputTrigger
}: RecipientTagsInputProps) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<TextInput | null>(null);
  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  const handleInputChange = (text: string) => {
    setInputValue(text);
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    if (onSearchChange) {
      debounceTimeoutRef.current = setTimeout(() => {
        onSearchChange(text);
      }, 300);
    }
  };

  const handleRemoveTag = (tagId: string) => {
    const tagIdStr = String(tagId);
    const updatedTags = tags.filter(tag => String(tag.id) !== tagIdStr);
    onTagsChange(updatedTags);
  };

  useEffect(() => {
    if (clearInputTrigger !== undefined) {
      setInputValue('');
    }
  }, [clearInputTrigger]);

  const textColor = isDark ? '#fff' : '#1a1a1a';
  const mutedText = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
  const inputBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)';

  return (
    <View style={styles.container}>
      <View style={[
        styles.tagsContainer,
        {
          backgroundColor: inputBg,
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
        }
      ]}>
        {tags.map((tag) => (
          <View
            key={String(tag.id)}
            style={[
              styles.tag,
              {
                backgroundColor: isDark ? '#fff' : '#1a1a1a',
              }
            ]}
            pointerEvents="box-none"
          >
            <Text style={[styles.tagText, { color: isDark ? '#0a0a0f' : '#fff' }]}>
              {tag.label}
            </Text>
            {!disabled && (
              <Pressable
                onPress={() => {
                  if (tag && tag.id) {
                    handleRemoveTag(tag.id);
                  }
                }}
                style={({ pressed }) => [
                  styles.removeButton,
                  { opacity: pressed ? 0.6 : 1 }
                ]}
                android_ripple={{ color: isDark ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)' }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={14} color={isDark ? '#0a0a0f' : '#fff'} />
              </Pressable>
            )}
          </View>
        ))}
        {tags.length < maxTags && (
          <TextInput
            ref={inputRef}
            style={[
              styles.input,
              {
                color: textColor,
              },
              disabled && styles.inputDisabled
            ]}
            placeholder={placeholder}
            placeholderTextColor={mutedText}
            value={inputValue}
            onChangeText={handleInputChange}
            editable={!disabled}
            autoCapitalize="none"
            autoCorrect={false}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    minHeight: 52,
    gap: 6,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '600',
  },
  removeButton: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
    paddingHorizontal: 8,
    minWidth: 120,
  },
  inputDisabled: {
    opacity: 0.5,
  },
});
