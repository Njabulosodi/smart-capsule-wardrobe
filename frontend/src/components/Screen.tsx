import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { colors, spacing } from '../theme';

export function Screen({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  content: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  inner: {
    gap: spacing.lg,
  },
});
