import { CloudSun, Shirt, ThermometerSun } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { CalmButton } from '../components/CalmButton';
import { InfoCard } from '../components/InfoCard';
import { Screen } from '../components/Screen';
import { useIntelliNestStore } from '../store/useIntelliNestStore';
import { colors, spacing, type } from '../theme';

export function OnboardingScreen() {
  const completeOnboarding = useIntelliNestStore((state) => state.completeOnboarding);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.kicker}>IntelliNest</Text>
        <Text style={styles.title}>A quiet daily outfit choice.</Text>
        <Text style={styles.body}>
          Start with a small capsule of go-to pieces. IntelliNest checks the weather, your day, and your comfort patterns.
        </Text>
      </View>

      <InfoCard>
        <View style={styles.row}>
          <Shirt size={22} color={colors.moss} />
          <View style={styles.copy}>
            <Text style={styles.cardTitle}>Only 5-8 items</Text>
            <Text style={styles.cardBody}>Your reliable pieces are enough for the first version.</Text>
          </View>
        </View>
      </InfoCard>

      <InfoCard>
        <View style={styles.row}>
          <CloudSun size={22} color={colors.rain} />
          <View style={styles.copy}>
            <Text style={styles.cardTitle}>Weather-aware</Text>
            <Text style={styles.cardBody}>Morning chill, afternoon warmth, humidity, rain, and commute time all matter.</Text>
          </View>
        </View>
      </InfoCard>

      <InfoCard>
        <View style={styles.row}>
          <ThermometerSun size={22} color={colors.clay} />
          <View style={styles.copy}>
            <Text style={styles.cardTitle}>Learns gently</Text>
            <Text style={styles.cardBody}>A single comfort tap helps adjust future recommendations.</Text>
          </View>
        </View>
      </InfoCard>

      <CalmButton label="Begin with today" tone="primary" onPress={completeOnboarding} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    paddingTop: spacing.xxl,
  },
  kicker: {
    color: colors.moss,
    fontSize: type.small,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  title: {
    color: colors.ink,
    fontSize: type.title,
    fontWeight: '800',
  },
  body: {
    color: colors.mutedInk,
    fontSize: type.body,
    lineHeight: 24,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  cardTitle: {
    color: colors.ink,
    fontSize: type.body,
    fontWeight: '800',
  },
  cardBody: {
    color: colors.mutedInk,
    fontSize: type.small,
    lineHeight: 19,
  },
});
