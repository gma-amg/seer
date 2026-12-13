import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { tokens } from '@/theme/tokens';
import { EyeE } from './Brand';

interface StateViewProps {
  variant: 'loading' | 'empty' | 'error';
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateView({
  variant,
  title,
  description,
  actionLabel,
  onAction,
}: StateViewProps) {
  return (
    <View style={styles.container}>
      <EyeE size={64} animate={variant === 'loading'} />
      <Text style={[styles.title, variant === 'error' && styles.errorTitle]}>
        {title}
      </Text>
      {description ? (
        <Text style={styles.description}>{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} style={styles.button}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: tokens.spacing.xxl,
    paddingHorizontal: tokens.spacing.xl,
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  title: {
    ...tokens.typography.section,
    color: tokens.colors.textPrimary,
    textAlign: 'center',
  },
  errorTitle: {
    color: tokens.colors.danger,
  },
  description: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
    textAlign: 'center',
  },
  button: {
    marginTop: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.lg,
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: tokens.spacing.sm,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.textPrimary,
  },
  buttonText: {
    ...tokens.typography.caption,
    color: tokens.colors.textOnAccent,
  },
});
