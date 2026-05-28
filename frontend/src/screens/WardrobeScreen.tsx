import * as ImagePicker from 'expo-image-picker';
import { Camera, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Image, StyleSheet, Text, TextInput, View } from 'react-native';

import { CalmButton } from '../components/CalmButton';
import { InfoCard } from '../components/InfoCard';
import { Screen } from '../components/Screen';
import { useIntelliNestStore } from '../store/useIntelliNestStore';
import { colors, spacing, type } from '../theme';
import { ClothingItem } from '../types';

const categories: ClothingItem['category'][] = ['Tops', 'Bottoms', 'Jackets', 'Shoes', 'Accessories'];

export function WardrobeScreen() {
  const wardrobe = useIntelliNestStore((state) => state.wardrobe);
  const addItem = useIntelliNestStore((state) => state.addItem);
  const [draft, setDraft] = useState({
    name: '',
    category: 'Tops' as ClothingItem['category'],
    color: '',
    style: 'casual',
    image_uri: '',
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
    if (!result.canceled) setDraft((current) => ({ ...current, image_uri: result.assets[0].uri }));
  };

  const save = async () => {
    if (!draft.name.trim()) return;
    await addItem({
      user_id: 1,
      name: draft.name.trim(),
      category: draft.category,
      color: draft.color || 'Neutral',
      style: draft.style || 'casual',
      weather_suitability: 'mild',
      image_uri: draft.image_uri || null,
      warmth_rating: draft.category === 'Jackets' ? 3 : 2,
      formality_level: draft.style === 'work' ? 4 : 2,
      water_resistant: draft.category === 'Shoes' || draft.category === 'Jackets',
      breathable: draft.category === 'Tops',
    });
    setDraft({ name: '', category: 'Tops', color: '', style: 'casual', image_uri: '' });
  };

  return (
    <Screen>
      <View>
        <Text style={styles.title}>Daily capsule</Text>
        <Text style={styles.body}>{wardrobe.length}/8 pieces. Keep this intentionally small.</Text>
      </View>

      <InfoCard>
        <View style={styles.form}>
          {draft.image_uri ? <Image source={{ uri: draft.image_uri }} style={styles.preview} /> : <View style={styles.placeholder}><Camera size={22} color={colors.faintInk} /></View>}
          <TextInput
            placeholder="Item name"
            placeholderTextColor={colors.faintInk}
            value={draft.name}
            onChangeText={(name) => setDraft((current) => ({ ...current, name }))}
            style={styles.input}
          />
          <TextInput
            placeholder="Color"
            placeholderTextColor={colors.faintInk}
            value={draft.color}
            onChangeText={(color) => setDraft((current) => ({ ...current, color }))}
            style={styles.input}
          />
          <View style={styles.chips}>
            {categories.map((category) => (
              <Text
                key={category}
                onPress={() => setDraft((current) => ({ ...current, category }))}
                style={[styles.chip, draft.category === category && styles.activeChip]}
              >
                {category}
              </Text>
            ))}
          </View>
          <View style={styles.actions}>
            <CalmButton label="Photo" icon={<Camera size={18} color={colors.ink} />} onPress={pickImage} style={styles.actionButton} />
            <CalmButton label="Add" icon={<Plus size={18} color={colors.surface} />} tone="primary" onPress={save} style={styles.actionButton} />
          </View>
        </View>
      </InfoCard>

      {wardrobe.map((item) => (
        <InfoCard key={item.id}>
          <View style={styles.itemRow}>
            {item.image_uri ? <Image source={{ uri: item.image_uri }} style={styles.thumb} /> : <View style={styles.thumb} />}
            <View style={styles.itemCopy}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemMeta}>{item.category} · {item.color} · warmth {item.warmth_rating}/5</Text>
            </View>
          </View>
        </InfoCard>
      ))}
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
  form: {
    gap: spacing.md,
  },
  preview: {
    width: '100%',
    height: 150,
    borderRadius: 8,
  },
  placeholder: {
    height: 116,
    borderRadius: 8,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    minHeight: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    color: colors.ink,
    backgroundColor: colors.canvas,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.mutedInk,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    overflow: 'hidden',
    fontWeight: '700',
  },
  activeChip: {
    backgroundColor: colors.moss,
    color: colors.surface,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
  itemRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  thumb: {
    width: 54,
    height: 54,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
  },
  itemCopy: {
    flex: 1,
  },
  itemName: {
    color: colors.ink,
    fontSize: type.body,
    fontWeight: '800',
  },
  itemMeta: {
    color: colors.mutedInk,
    fontSize: type.small,
    marginTop: spacing.xs,
  },
});
