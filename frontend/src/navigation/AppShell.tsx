import { ClipboardList, FileQuestion, Home, Settings, Shirt, Sparkles } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, type } from '../theme';
import { useIntelliNestStore } from '../store/useIntelliNestStore';
import { FeedbackScreen } from '../screens/FeedbackScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { OutfitDetailsScreen } from '../screens/OutfitDetailsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { SurveyScreen } from '../screens/SurveyScreen';
import { WardrobeScreen } from '../screens/WardrobeScreen';

const tabs = [
  { view: 'home', label: 'Today', icon: Home },
  { view: 'wardrobe', label: 'Capsule', icon: Shirt },
  { view: 'details', label: 'Why', icon: ClipboardList },
  { view: 'feedback', label: 'Feel', icon: Sparkles },
  { view: 'survey', label: 'Survey', icon: FileQuestion },
  { view: 'settings', label: 'Settings', icon: Settings },
] as const;

export function AppShell() {
  const activeView = useIntelliNestStore((state) => state.activeView);
  const setView = useIntelliNestStore((state) => state.setView);
  const hasCompletedOnboarding = useIntelliNestStore((state) => state.hasCompletedOnboarding);

  if (!hasCompletedOnboarding) {
    return <OnboardingScreen />;
  }

  return (
    <View style={styles.shell}>
      <View style={styles.scene}>{renderScene(activeView)}</View>
      <View style={styles.tabs}>
        {tabs.map(({ view, label, icon: Icon }) => {
          const active = activeView === view;
          return (
            <Pressable
              key={view}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setView(view)}
              style={styles.tab}
            >
              <Icon size={20} color={active ? colors.moss : colors.faintInk} />
              <Text style={[styles.tabLabel, active && styles.activeLabel]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function renderScene(view: string) {
  switch (view) {
    case 'wardrobe':
      return <WardrobeScreen />;
    case 'details':
      return <OutfitDetailsScreen />;
    case 'feedback':
      return <FeedbackScreen />;
    case 'survey':
      return <SurveyScreen />;
    case 'settings':
      return <SettingsScreen />;
    default:
      return <HomeScreen />;
  }
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
  scene: {
    flex: 1,
  },
  tabs: {
    minHeight: 72,
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.surface,
    paddingTop: spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  tabLabel: {
    color: colors.faintInk,
    fontSize: type.micro,
    fontWeight: '700',
  },
  activeLabel: {
    color: colors.moss,
  },
});
