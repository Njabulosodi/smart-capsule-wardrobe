import { CloudRain, MapPin, RefreshCw, Search, Shirt, SunMedium } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { CalmButton } from '../components/CalmButton';
import { InfoCard } from '../components/InfoCard';
import { Screen } from '../components/Screen';
import { useIntelliNestStore } from '../store/useIntelliNestStore';
import { colors, spacing, type } from '../theme';
import { ContextMode } from '../types';

const modes: { key: ContextMode; label: string }[] = [
  { key: 'workday', label: 'Workday' },
  { key: 'casual', label: 'Casual' },
  { key: 'exercise', label: 'Exercise' },
  { key: 'formal_event', label: 'Formal' },
];

export function HomeScreen() {
  const weather = useIntelliNestStore((state) => state.weather);
  const recommendation = useIntelliNestStore((state) => state.recommendation);
  const contextMode = useIntelliNestStore((state) => state.contextMode);
  const city = useIntelliNestStore((state) => state.city);
  const setContextMode = useIntelliNestStore((state) => state.setContextMode);
  const setCity = useIntelliNestStore((state) => state.setCity);
  const refreshRecommendation = useIntelliNestStore((state) => state.refreshRecommendation);
  const isLoading = useIntelliNestStore((state) => state.isLoading);
  const error = useIntelliNestStore((state) => state.error);
  const [locationInput, setLocationInput] = useState(city);

  const updateLocation = () => {
    setCity(locationInput);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.kicker}>Today</Text>
        <Text style={styles.title}>{recommendation?.headline ?? 'Preparing a calm recommendation.'}</Text>
      </View>

      <InfoCard>
        <View style={styles.locationRow}>
          <MapPin size={22} color={colors.moss} />
          <TextInput
            value={locationInput}
            onChangeText={setLocationInput}
            onSubmitEditing={updateLocation}
            placeholder="City, e.g. Cape Town"
            placeholderTextColor={colors.faintInk}
            returnKeyType="search"
            style={styles.locationInput}
          />
          <CalmButton
            label="Use"
            icon={<Search size={16} color={colors.surface} />}
            tone="primary"
            onPress={updateLocation}
            style={styles.locationButton}
          />
        </View>
      </InfoCard>

      <View style={styles.segment}>
        {modes.map((mode) => (
          <Text
            key={mode.key}
            onPress={() => setContextMode(mode.key)}
            style={[styles.mode, contextMode === mode.key && styles.activeMode]}
          >
            {mode.label}
          </Text>
        ))}
      </View>

      {weather && (
        <InfoCard>
          <View style={styles.weatherRow}>
            <SunMedium size={24} color={colors.clay} />
            <View style={styles.flex}>
              <Text style={styles.cardTitle}>{weather.current_temp_c}°C in {weather.city}</Text>
              <Text style={styles.cardBody}>{weather.summary}</Text>
            </View>
          </View>
          <View style={styles.metrics}>
            <Metric label="Morning" value={`${weather.morning_temp_c}°`} />
            <Metric label="Afternoon" value={`${weather.afternoon_temp_c}°`} />
            <Metric label="Humidity" value={`${weather.humidity}%`} />
            <Metric label="Rain" value={`${Math.round(weather.rain_probability * 100)}%`} />
          </View>
        </InfoCard>
      )}

      <InfoCard>
        <View style={styles.weatherRow}>
          <Shirt size={24} color={colors.moss} />
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>{recommendation?.confidence ?? 'Learning'}</Text>
            <Text style={styles.cardBody}>
              {recommendation ? recommendation.items.map((item) => item.name).join(' + ') : 'Add your capsule or start the API to see an outfit.'}
            </Text>
          </View>
        </View>
      </InfoCard>

      {recommendation?.layer_suggestion && (
        <InfoCard>
          <Text style={styles.cardTitle}>Layer note</Text>
          <Text style={styles.cardBody}>{recommendation.layer_suggestion}</Text>
        </InfoCard>
      )}

      {recommendation?.rain_alert && (
        <InfoCard>
          <View style={styles.weatherRow}>
            <CloudRain size={22} color={colors.rain} />
            <Text style={[styles.cardBody, styles.flex]}>{recommendation.rain_alert}</Text>
          </View>
        </InfoCard>
      )}

      {error && <Text style={styles.error}>{error}</Text>}
      <CalmButton
        label={isLoading ? 'Checking quietly...' : 'Refresh'}
        icon={<RefreshCw size={18} color={colors.surface} />}
        tone="primary"
        onPress={refreshRecommendation}
      />
    </Screen>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
  },
  kicker: {
    color: colors.moss,
    fontSize: type.small,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  title: {
    color: colors.ink,
    fontSize: type.heading,
    fontWeight: '800',
    lineHeight: 29,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  mode: {
    flex: 1,
    borderRadius: 7,
    color: colors.mutedInk,
    fontSize: type.small,
    fontWeight: '800',
    overflow: 'hidden',
    paddingVertical: spacing.sm,
    textAlign: 'center',
  },
  activeMode: {
    backgroundColor: colors.surface,
    color: colors.ink,
  },
  locationRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  locationInput: {
    flex: 1,
    minHeight: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.canvas,
    color: colors.ink,
    fontSize: type.body,
    paddingHorizontal: spacing.md,
  },
  locationButton: {
    minWidth: 96,
  },
  weatherRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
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
  metrics: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  metric: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: colors.canvas,
    padding: spacing.sm,
  },
  metricValue: {
    color: colors.ink,
    fontSize: type.body,
    fontWeight: '800',
  },
  metricLabel: {
    color: colors.faintInk,
    fontSize: type.micro,
    marginTop: 2,
  },
  error: {
    color: colors.clay,
    fontSize: type.small,
  },
});
