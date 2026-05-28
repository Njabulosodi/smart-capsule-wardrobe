import { Check, Send } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { CalmButton } from '../components/CalmButton';
import { InfoCard } from '../components/InfoCard';
import { Screen } from '../components/Screen';
import { useIntelliNestStore } from '../store/useIntelliNestStore';
import { colors, spacing, type } from '../theme';
import { SurveyResponse } from '../types';

const closetSizes = ['Under 20', '20-50', '50-100', '100+', "I don't know"];
const outfitTimes = ['Under 2 mins', '2-5 mins', '5-15 mins', '15+ mins'];
const blockers = ['Takes too much time', 'Privacy concerns', "Don't know what to pick", 'Need to see it work first', "Nothing - I'd do it"];
const features = [
  'Outfit suggestions based on weather',
  'Pack for a trip using only my items',
  'I bought this new item - what matches?',
  'Calendar-aware outfits: meeting vs gym vs date',
];
const payOptions = ['Yes', 'Maybe - need free trial first', 'No', "Only if it's free with ads"];
const genders = ['Female', 'Male'];

const initialSurvey: SurveyResponse = {
  user_id: 1,
  closet_size: '',
  outfit_pick_time: '',
  upload_interest: 3,
  upload_blocker: '',
  useful_feature: '',
  willingness_to_pay: '',
  age: '',
  gender: '',
  city: '',
  beta_email: '',
};

export function SurveyScreen() {
  const submitSurvey = useIntelliNestStore((state) => state.submitSurvey);
  const isLoading = useIntelliNestStore((state) => state.isLoading);
  const [survey, setSurvey] = useState(initialSurvey);
  const [saved, setSaved] = useState(false);

  const setField = <Key extends keyof SurveyResponse>(key: Key, value: SurveyResponse[Key]) => {
    setSaved(false);
    setSurvey((current) => ({ ...current, [key]: value }));
  };

  const canSubmit = Boolean(
    survey.closet_size &&
      survey.outfit_pick_time &&
      survey.upload_blocker &&
      survey.useful_feature &&
      survey.willingness_to_pay &&
      survey.age.trim() &&
      survey.gender &&
      survey.city.trim() &&
      survey.beta_email.trim(),
  );

  const submit = async () => {
    if (!canSubmit) return;
    await submitSurvey(survey);
    setSaved(true);
  };

  return (
    <Screen>
      <View>
        <Text style={styles.kicker}>Beta Survey</Text>
        <Text style={styles.title}>Ambient Daily Preparation Assistant</Text>
        <Text style={styles.body}>A few answers help shape the capsule setup without adding noise to your morning flow.</Text>
      </View>

      <Question title="How many items are in your closet right now?">
        <ChoiceGroup options={closetSizes} value={survey.closet_size} onSelect={(value) => setField('closet_size', value)} />
      </Question>

      <Question title="How long does it take you to pick an outfit on a normal workday?">
        <ChoiceGroup options={outfitTimes} value={survey.outfit_pick_time} onSelect={(value) => setField('outfit_pick_time', value)} />
      </Question>

      <Question title='Would you upload 5-8 of your "go-to" items to get daily outfit suggestions?'>
        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map((rating) => (
            <Text
              key={rating}
              onPress={() => setField('upload_interest', rating)}
              style={[styles.rating, survey.upload_interest === rating && styles.activeRating]}
            >
              {rating}
            </Text>
          ))}
        </View>
      </Question>

      <Question title="What would stop you from uploading photos of your clothes?">
        <ChoiceGroup options={blockers} value={survey.upload_blocker} onSelect={(value) => setField('upload_blocker', value)} />
      </Question>

      <Question title="Which feature would be most useful to you?">
        <ChoiceGroup options={features} value={survey.useful_feature} onSelect={(value) => setField('useful_feature', value)} />
      </Question>

      <Question title="Would you pay R50/month if this saved you 10 mins every morning?">
        <ChoiceGroup options={payOptions} value={survey.willingness_to_pay} onSelect={(value) => setField('willingness_to_pay', value)} />
      </Question>

      <InfoCard>
        <Text style={styles.cardTitle}>About you</Text>
        <View style={styles.fieldGrid}>
          <TextInput
            value={survey.age}
            onChangeText={(value) => setField('age', value)}
            placeholder="Age"
            placeholderTextColor={colors.faintInk}
            keyboardType="number-pad"
            style={styles.input}
          />
          <TextInput
            value={survey.city}
            onChangeText={(value) => setField('city', value)}
            placeholder="City"
            placeholderTextColor={colors.faintInk}
            style={styles.input}
          />
          <TextInput
            value={survey.beta_email}
            onChangeText={(value) => setField('beta_email', value)}
            placeholder="Email for beta access"
            placeholderTextColor={colors.faintInk}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>
        <ChoiceGroup options={genders} value={survey.gender} onSelect={(value) => setField('gender', value)} />
      </InfoCard>

      {saved && (
        <InfoCard>
          <View style={styles.savedRow}>
            <Check size={20} color={colors.moss} />
            <Text style={styles.savedText}>Saved. Thank you for helping shape the beta.</Text>
          </View>
        </InfoCard>
      )}

      <CalmButton
        label={isLoading ? 'Saving quietly...' : 'Submit survey'}
        icon={<Send size={18} color={colors.surface} />}
        tone="primary"
        onPress={submit}
        style={!canSubmit ? styles.disabled : undefined}
      />
    </Screen>
  );
}

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <InfoCard>
      <Text style={styles.cardTitle}>{title}</Text>
      <View style={styles.questionBody}>{children}</View>
    </InfoCard>
  );
}

function ChoiceGroup({ options, value, onSelect }: { options: string[]; value: string; onSelect: (value: string) => void }) {
  return (
    <View style={styles.choices}>
      {options.map((option) => (
        <Text key={option} onPress={() => onSelect(option)} style={[styles.choice, value === option && styles.activeChoice]}>
          {option}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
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
    marginTop: spacing.xs,
  },
  body: {
    color: colors.mutedInk,
    fontSize: type.body,
    lineHeight: 24,
    marginTop: spacing.sm,
  },
  cardTitle: {
    color: colors.ink,
    fontSize: type.body,
    fontWeight: '800',
  },
  questionBody: {
    marginTop: spacing.md,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  choice: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.mutedInk,
    fontSize: type.small,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  activeChoice: {
    backgroundColor: colors.moss,
    borderColor: colors.moss,
    color: colors.surface,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  rating: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.mutedInk,
    fontSize: type.body,
    fontWeight: '800',
    lineHeight: 42,
    overflow: 'hidden',
    textAlign: 'center',
  },
  activeRating: {
    backgroundColor: colors.moss,
    color: colors.surface,
  },
  fieldGrid: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  input: {
    minHeight: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.canvas,
    color: colors.ink,
    fontSize: type.body,
    paddingHorizontal: spacing.md,
  },
  savedRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  savedText: {
    color: colors.moss,
    flex: 1,
    fontSize: type.small,
    fontWeight: '800',
  },
  disabled: {
    opacity: 0.5,
  },
});
