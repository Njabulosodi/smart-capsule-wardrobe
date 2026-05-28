import { create } from 'zustand';

import { api } from '../api/client';
import { ClothingItem, ContextMode, Preferences, Recommendation, SurveyResponse, Weather } from '../types';

type AppView = 'onboarding' | 'home' | 'wardrobe' | 'details' | 'feedback' | 'survey' | 'settings';

type IntelliNestState = {
  activeView: AppView;
  contextMode: ContextMode;
  city: string;
  hasCompletedOnboarding: boolean;
  wardrobe: ClothingItem[];
  weather?: Weather;
  recommendation?: Recommendation;
  preferences?: Preferences;
  isLoading: boolean;
  error?: string;
  setView: (view: AppView) => void;
  setContextMode: (mode: ContextMode) => void;
  setCity: (city: string) => Promise<void>;
  completeOnboarding: () => void;
  bootstrap: () => Promise<void>;
  refreshRecommendation: () => Promise<void>;
  addItem: (item: Omit<ClothingItem, 'id'>) => Promise<void>;
  sendFeedback: (feedbackType: string) => Promise<void>;
  updatePreferences: (payload: Partial<Preferences>) => Promise<void>;
  submitSurvey: (payload: SurveyResponse) => Promise<void>;
};

export const useIntelliNestStore = create<IntelliNestState>((set, get) => ({
  activeView: 'onboarding',
  contextMode: 'workday',
  city: 'Johannesburg',
  hasCompletedOnboarding: false,
  wardrobe: [],
  isLoading: false,
  setView: (activeView) => set({ activeView }),
  setContextMode: (contextMode) => {
    set({ contextMode });
    get().refreshRecommendation();
  },
  completeOnboarding: () => set({ hasCompletedOnboarding: true, activeView: 'home' }),
  bootstrap: async () => {
    set({ isLoading: true, error: undefined });
    try {
      const [wardrobe, weather, preferences] = await Promise.all([
        api.getWardrobe(),
        api.getWeather(get().city),
        api.getPreferences(),
      ]);
      set({ wardrobe, weather, preferences, isLoading: false });
      await get().refreshRecommendation();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Something went quiet unexpectedly.', isLoading: false });
    }
  },
  refreshRecommendation: async () => {
    set({ isLoading: true, error: undefined });
    try {
      const recommendation = await api.generateRecommendation(get().contextMode, get().city);
      set({ recommendation, weather: recommendation.weather, isLoading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unable to choose an outfit yet.', isLoading: false });
    }
  },
  addItem: async (item) => {
    const saved = await api.addClothingItem(item);
    set({ wardrobe: [...get().wardrobe, saved] });
  },
  setCity: async (city) => {
    const nextCity = city.trim();
    if (!nextCity) return;
    set({ city: nextCity });
    await get().refreshRecommendation();
  },
  sendFeedback: async (feedbackType) => {
    const recommendation = get().recommendation;
    if (!recommendation) return;
    await api.submitFeedback(recommendation.id, feedbackType);
    await get().bootstrap();
    set({ activeView: 'home' });
  },
  updatePreferences: async (payload) => {
    const preferences = await api.updatePreferences(payload);
    set({ preferences });
  },
  submitSurvey: async (payload) => {
    set({ isLoading: true, error: undefined });
    try {
      await api.submitSurvey(payload);
      set({ isLoading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unable to save survey right now.', isLoading: false });
      throw error;
    }
  },
}));
