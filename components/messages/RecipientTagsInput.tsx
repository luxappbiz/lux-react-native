import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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
    const updatedTags = tags.filter(tag => tag.id !== tagId);
    onTagsChange(updatedTags);
  };

  useEffect(() => {
    if (clearInputTrigger !== undefined) {
      setInputValue('');
    }
  }, [clearInputTrigger]);

  const isDark = theme === 'dark';

  return (
    <View style={styles.container}>
      <View style={[
        styles.tagsContainer,
        {
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
          borderColor: isDark ? '#444' : '#ccc'
        }
      ]}>
        {tags.map((tag) => (
          <View 
            key={tag.id} 
            style={[
              styles.tag,
              { backgroundColor: isDark ? 'rgba(0, 201, 81, 0.2)' : 'rgba(0, 201, 81, 0.1)' }
            ]}
          >
            <Text style={[styles.tagText, { color: isDark ? '#fff' : '#000' }]}>
              {tag.label}
            </Text>
            {!disabled && (
              <Pressable
                style={[
                  styles.removeButton,
                  { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }
                ]}
                onPress={() => handleRemoveTag(tag.id)}
              >
                <Ionicons name="close" size={14} color={isDark ? '#fff' : '#000'} />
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
                color: isDark ? '#fff' : '#000',
                placeholderTextColor: isDark ? '#666' : '#999'
              },
              disabled && styles.inputDisabled
            ]}
            placeholder={placeholder}
            placeholderTextColor={isDark ? '#666' : '#999'}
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
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    minHeight: 48,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    margin: 2,
  },
  tagText: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 6,
  },
  removeButton: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    minWidth: 120,
  },
  inputDisabled: {
    opacity: 0.5,
  },
});
