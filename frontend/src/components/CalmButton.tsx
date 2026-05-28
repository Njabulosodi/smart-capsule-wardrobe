import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { colors, spacing, type } from '../theme';

type Props = {
  label: string;
  icon?: ReactNode;
  tone?: 'primary' | 'secondary' | 'quiet';
  onPress: () => void;
  style?: ViewStyle;
};

export function CalmButton({ label, icon, tone = 'secondary', onPress, style }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[tone],
        pressed && styles.pressed,
        style,
      ]}
    >
      {icon}
      <Text style={[styles.label, tone === 'primary' && styles.primaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 46,
    borderRadius: 8,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  primary: {
    backgroundColor: colors.moss,
  },
  secondary: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
  },
  quiet: {
    backgroundColor: 'transparent',
  },
  pressed: {
    opacity: 0.72,
  },
  label: {
    color: colors.ink,
    fontSize: type.body,
    fontWeight: '600',
  },
  primaryLabel: {
    color: colors.surface,
  },
});
