import { CloudRain, Palette, ThermometerSnowflake, ThermometerSun } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { CalmButton } from '../components/CalmButton';
import { InfoCard } from '../components/InfoCard';
import { Screen } from '../components/Screen';
import { useIntelliNestStore } from '../store/useIntelliNestStore';
import { colors, spacing, type } from '../theme';

const feedback = [
  { label: 'Too Cold', icon: ThermometerSnowflake },
  { label: 'Too Warm', icon: ThermometerSun },
  { label: 'Needed Rain Protection', icon: CloudRain },
  { label: 'Wrong Style', icon: Palette },
];

export function FeedbackScreen() {
  const sendFeedback = useIntelliNestStore((state) => state.sendFeedback);
  const recommendation = useIntelliNestStore((state) => state.recommendation);

  return (
    <Screen>
      <View>
        <Text style={styles.title}>How did it feel?</Text>
        <Text style={styles.body}>One tap is enough. No ratings, no judgment.</Text>
      </View>

      <InfoCard>
        <Text style={styles.cardTitle}>{recommendation ? recommendation.items.map((item) => item.name).join(' + ') : 'No outfit selected yet'}</Text>
        <Text style={styles.cardBody}>Your feedback adjusts comfort preferences for future mornings.</Text>
      </InfoCard>

      <View style={styles.grid}>
        {feedback.map(({ label, icon: Icon }) => (
          <CalmButton
            key={label}
            label={label}
            icon={<Icon size={18} color={colors.ink} />}
            onPress={() => sendFeedback(label)}
            style={styles.feedbackButton}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontSize: type.heading,
    fontWeight: '800',
  },
  body: {
    color: colors.mutedInk,
    fontSize: type.body,
    marginTop: spacing.xs,
  },
  cardTitle: {
    color: colors.ink,
    fontSize: type.body,
    fontWeight: '800',
  },
  cardBody: {
    color: colors.mutedInk,
    fontSize: type.small,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  grid: {
    gap: spacing.sm,
  },
  feedbackButton: {
    justifyContent: 'flex-start',
  },
});
