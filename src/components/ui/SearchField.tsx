import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { tokens } from '@/theme/tokens';
import { Icon } from './Icon';

interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  autoFocus?: boolean;
}

/** White pill search input with hairline border. */
export function SearchField({ value, onChangeText, placeholder, autoFocus }: SearchFieldProps) {
  return (
    <View style={styles.bar}>
      <Icon name="search" size={18} color={tokens.colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={tokens.colors.placeholder}
        style={styles.input}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
        accessibilityLabel={placeholder}
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityLabel="Clear search">
          <Icon name="close" size={16} color={tokens.colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    paddingHorizontal: 18,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface1,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    ...tokens.typography.body,
    color: tokens.colors.ink,
    outlineStyle: 'none',
  } as object,
});
