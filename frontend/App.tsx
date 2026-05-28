import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet } from 'react-native';
import { useEffect } from 'react';

import { AppShell } from './src/navigation/AppShell';
import { colors } from './src/theme';
import { useIntelliNestStore } from './src/store/useIntelliNestStore';

export default function App() {
  const bootstrap = useIntelliNestStore((state) => state.bootstrap);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <AppShell />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
});
