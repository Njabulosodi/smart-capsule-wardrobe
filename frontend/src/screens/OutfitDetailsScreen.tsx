import { Layers, ListChecks } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { InfoCard } from '../components/InfoCard';
import { Screen } from '../components/Screen';
import { useIntelliNestStore } from '../store/useIntelliNestStore';
import { colors, spacing, type } from '../theme';

export function OutfitDetailsScreen() {
  const recommendation = useIntelliNestStore((state) => state.recommendation);

  if (!recommendation) {
    return (
      <Screen>
        <Text style={styles.title}>No recommendation yet</Text>
        <Text style={styles.body}>Start from Today after your backend is running.</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <View>
        <Text style={styles.title}>Why this outfit</Text>
        <Text style={styles.body}>A transparent score, based on comfort and weather.</Text>
      </View>

      <InfoCard>
        <View style={styles.row}>
          <ListChecks size={22} color={colors.moss} />
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>Score {Math.round(recommendation.score)}</Text>
            <Text style={styles.cardBody}>{recommendation.confidence}</Text>
          </View>
        </View>
      </InfoCard>

      <InfoCard>
        <Text style={styles.cardTitle}>Reasoning</Text>
        {recommendation.reasoning.map((reason) => (
          <Text key={reason} style={styles.reason}>• {reason}</Text>
        ))}
      </InfoCard>

      {recommendation.alternatives.length > 0 && (
        <InfoCard>
          <View style={styles.row}>
            <Layers size={22} color={colors.rain} />
            <Text style={[styles.cardTitle, styles.flex]}>Alternatives</Text>
          </View>
          {recommendation.alternatives.map((option) => (
            <View key={option.item_ids.join('-')} style={styles.option}>
              <Text style={styles.optionTitle}>{option.item_names.join(' + ')}</Text>
              <Text style={styles.cardBody}>{option.reason}</Text>
            </View>
          ))}
        </InfoCard>
      )}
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
    lineHeight: 24,
    marginTop: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  flex: {
    flex: 1,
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
  reason: {
    color: colors.mutedInk,
    fontSize: type.small,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  option: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  optionTitle: {
    color: colors.ink,
    fontSize: type.small,
    fontWeight: '800',
  },
});
