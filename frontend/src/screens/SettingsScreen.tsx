import { Bell, BellOff, Minus, Plus } from 'lucide-react-native';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { CalmButton } from '../components/CalmButton';
import { InfoCard } from '../components/InfoCard';
import { Screen } from '../components/Screen';
import { useIntelliNestStore } from '../store/useIntelliNestStore';
import { colors, spacing, type } from '../theme';

export function SettingsScreen() {
  const preferences = useIntelliNestStore((state) => state.preferences);
  const updatePreferences = useIntelliNestStore((state) => state.updatePreferences);

  if (!preferences) {
    return (
      <Screen>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.body}>Preferences will appear after the backend is seeded.</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <View>
        <Text style={styles.title}>Quiet preferences</Text>
        <Text style={styles.body}>Small adjustments, only when they help.</Text>
      </View>

      <InfoCard>
        <Text style={styles.cardTitle}>Temperature sensitivity</Text>
        <Text style={styles.cardBody}>Current: {preferences.temperature_sensitivity}</Text>
        <View style={styles.actions}>
          <CalmButton
            label="Cooler"
            icon={<Minus size={18} color={colors.ink} />}
            onPress={() => updatePreferences({ temperature_sensitivity: Math.max(preferences.temperature_sensitivity - 1, -2) })}
            style={styles.action}
          />
          <CalmButton
            label="Warmer"
            icon={<Plus size={18} color={colors.ink} />}
            onPress={() => updatePreferences({ temperature_sensitivity: Math.min(preferences.temperature_sensitivity + 1, 2) })}
            style={styles.action}
          />
        </View>
      </InfoCard>

      <InfoCard>
        <Text style={styles.cardTitle}>Commute duration</Text>
        <Text style={styles.cardBody}>{preferences.commute_minutes} minutes</Text>
        <View style={styles.actions}>
          <CalmButton
            label="-5 min"
            onPress={() => updatePreferences({ commute_minutes: Math.max(preferences.commute_minutes - 5, 0) })}
            style={styles.action}
          />
          <CalmButton
            label="+5 min"
            onPress={() => updatePreferences({ commute_minutes: Math.min(preferences.commute_minutes + 5, 180) })}
            style={styles.action}
          />
        </View>
      </InfoCard>

      <InfoCard>
        <View style={styles.settingRow}>
          {preferences.notifications_enabled ? <Bell size={22} color={colors.moss} /> : <BellOff size={22} color={colors.faintInk} />}
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>Gentle notification</Text>
            <Text style={styles.cardBody}>Off by default for the MVP.</Text>
          </View>
          <Switch
            value={preferences.notifications_enabled}
            onValueChange={(notifications_enabled) => updatePreferences({ notifications_enabled })}
            trackColor={{ false: colors.line, true: colors.sage }}
            thumbColor={colors.surface}
          />
        </View>
      </InfoCard>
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
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  action: {
    flex: 1,
  },
  settingRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
});
