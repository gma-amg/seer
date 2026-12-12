import React from 'react';
import { StyleProp, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { tokens } from '@/theme/tokens';
import { RoundSaveButton } from './Buttons';
import { HandNote } from './HandNote';

interface SaveBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  showStartHere?: boolean;
  showHelper?: boolean;
  onHelperLinkPress?: () => void;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** White pill with borderless link input and the round tomato + button. */
export function SaveBar({
  value,
  onChangeText,
  onSubmit,
  disabled,
  showStartHere,
  showHelper = true,
  onHelperLinkPress,
  autoFocus,
  style,
}: SaveBarProps) {
  return (
    <View style={style}>
      {showStartHere ? (
        <HandNote text="start here" arrow style={styles.startHere} />
      ) : null}
      <View style={styles.bar}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          placeholder="Paste a link you love…"
          placeholderTextColor={tokens.colors.placeholder}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="go"
          editable={!disabled}
          autoFocus={autoFocus}
          accessibilityLabel="Paste a link to save"
        />
        <RoundSaveButton onPress={onSubmit} disabled={disabled} />
      </View>
      {showHelper ? (
        <Text style={styles.helper}>
          Works with TikTok, Instagram, YouTube and websites ·{' '}
          <Text style={styles.helperLink} onPress={onHelperLinkPress} accessibilityRole="link">
            upload a screenshot
          </Text>
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  startHere: {
    position: 'absolute',
    right: 70,
    top: -30,
    zIndex: 1,
    transform: [{ rotate: '-5deg' }],
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: tokens.radius.pill,
    paddingVertical: 6,
    paddingRight: 6,
    paddingLeft: 20,
    boxShadow: tokens.shadow.soft,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 48,
    ...tokens.typography.body,
    color: tokens.colors.ink,
    outlineStyle: 'none',
  } as object,
  helper: {
    ...tokens.typography.helper,
    color: tokens.colors.muted,
    marginTop: 10,
    marginLeft: 20,
  },
  helperLink: {
    fontFamily: tokens.fonts.uiMedium,
    color: tokens.colors.cobalt,
    textDecorationLine: 'underline',
  },
});
