import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SecondaryButton } from '@/components/ui/Buttons';
import { EyeE } from '@/components/ui/EyeE';
import { tokens } from '@/theme/tokens';

interface StateViewProps {
  variant: 'loading' | 'empty' | 'error';
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Empty / loading / error state: 64 px eye-e, Fraunces 24 title, one muted line, one button. */
export function StateView({ variant, title, description, actionLabel, onAction }: StateViewProps) {
  return (
    <View style={styles.container}>
      <EyeE size={64} motion={variant === 'loading' ? 'scan' : 'glance'} />
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {actionLabel && onAction ? (
        <SecondaryButton label={actionLabel} onPress={onAction} compact style={styles.button} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
    gap: 10,
  },
  title: {
    ...tokens.typography.section,
    color: tokens.colors.ink,
    textAlign: 'center',
    marginTop: 8,
  },
  description: {
    ...tokens.typography.small,
    color: tokens.colors.muted,
    textAlign: 'center',
    maxWidth: 300,
  },
  button: {
    marginTop: 10,
  },
});
