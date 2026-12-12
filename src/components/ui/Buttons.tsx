import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { tokens } from '@/theme/tokens';
import { Icon, IconName } from './Icon';

type BaseProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
};

/** Pressable with the kit's press feedback: scale .97 over 150 ms. */
export function PressScale({
  style,
  children,
  ...rest
}: BaseProps & { children: React.ReactNode }) {
  return (
    <Pressable
      {...rest}
      style={({ pressed }) => [
        style,
        { transitionDuration: `${tokens.motion.fast}ms` } as ViewStyle,
        pressed && styles.pressed,
        rest.disabled && styles.disabled,
      ]}
    >
      {children}
    </Pressable>
  );
}

interface LabelButtonProps extends BaseProps {
  label: string;
  icon?: IconName;
  compact?: boolean;
}

/** Tomato pill – save actions only. */
export function PrimaryButton({ label, icon, compact, style, ...rest }: LabelButtonProps) {
  return (
    <PressScale
      accessibilityRole="button"
      {...rest}
      style={[styles.pill, styles.primary, compact && styles.compact, style]}
    >
      {icon ? <Icon name={icon} size={18} color={tokens.colors.white} strokeWidth={2} /> : null}
      <Text style={[styles.label, styles.primaryLabel]}>{label}</Text>
    </PressScale>
  );
}

/** White pill with hairline. */
export function SecondaryButton({ label, icon, compact, style, ...rest }: LabelButtonProps) {
  return (
    <PressScale
      accessibilityRole="button"
      {...rest}
      style={[styles.pill, styles.secondary, compact && styles.compact, style]}
    >
      {icon ? <Icon name={icon} size={18} /> : null}
      <Text style={styles.label}>{label}</Text>
    </PressScale>
  );
}

/** 52 px round tomato + button. */
export function RoundSaveButton({
  size = tokens.size.buttonHeight,
  shadow = false,
  style,
  ...rest
}: BaseProps & { size?: number; shadow?: boolean }) {
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel="Save it"
      {...rest}
      style={[
        styles.round,
        { width: size, height: size },
        shadow && { boxShadow: tokens.shadow.cta },
        style,
      ]}
    >
      <Icon name="plus" size={size > 48 ? 22 : 20} color={tokens.colors.white} strokeWidth={2} />
    </PressScale>
  );
}

/** 44 px white circle with hairline border (header / overlay actions). */
export function CircleButton({
  icon,
  children,
  iconColor,
  filled,
  style,
  ...rest
}: BaseProps & {
  icon?: IconName;
  iconColor?: string;
  filled?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <PressScale accessibilityRole="button" {...rest} style={[styles.circle, style]}>
      {icon ? <Icon name={icon} size={19} color={iconColor} filled={filled} /> : children}
    </PressScale>
  );
}

/** Underlined ink text link ("See map", "See all"). */
export function TextLink({
  label,
  color = tokens.colors.ink,
  underline = true,
  style,
  ...rest
}: BaseProps & { label: string; color?: string; underline?: boolean }) {
  return (
    <Pressable accessibilityRole="link" hitSlop={10} {...rest} style={style}>
      <Text
        style={[
          styles.link,
          { color, textDecorationLine: underline ? 'underline' : 'none' },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  disabled: {
    opacity: 0.5,
  },
  pill: {
    height: tokens.size.buttonHeight,
    paddingHorizontal: 24,
    borderRadius: tokens.radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  compact: {
    height: tokens.size.touchMin,
    paddingHorizontal: 18,
  },
  primary: {
    backgroundColor: tokens.colors.tomato,
  },
  secondary: {
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
  },
  label: {
    fontFamily: tokens.fonts.uiMedium,
    fontSize: 16,
    lineHeight: 20,
    color: tokens.colors.ink,
  },
  primaryLabel: {
    color: tokens.colors.white,
  },
  round: {
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.tomato,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: tokens.size.touchMin,
    height: tokens.size.touchMin,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  link: {
    ...tokens.typography.smallMedium,
  },
});
