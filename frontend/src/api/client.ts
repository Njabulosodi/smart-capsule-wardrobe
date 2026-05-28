import { ClothingItem, ContextMode, Preferences, Recommendation, SurveyResponse, Weather } from '../types';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://127.0.0.1:8001';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  getWardrobe: () => request<ClothingItem[]>('/wardrobe'),
  getWeather: (city = 'Johannesburg') => request<Weather>(`/weather?city=${encodeURIComponent(city)}`),
  getPreferences: () => request<Preferences>('/preferences'),
  updatePreferences: (payload: Partial<Preferences>) =>
    request<Preferences>('/preferences', { method: 'PATCH', body: JSON.stringify(payload) }),
  addClothingItem: (payload: Omit<ClothingItem, 'id'>) =>
    request<ClothingItem>('/clothing-items', { method: 'POST', body: JSON.stringify(payload) }),
  generateRecommendation: (context_mode: ContextMode, city = 'Johannesburg') =>
    request<Recommendation>('/recommendations/generate', {
      method: 'POST',
      body: JSON.stringify({ user_id: 1, context_mode, city }),
    }),
  submitFeedback: (recommendation_id: number, feedback_type: string) =>
    request<{ status: string }>('/feedback', {
      method: 'POST',
      body: JSON.stringify({ user_id: 1, recommendation_id, feedback_type }),
    }),
  submitSurvey: (payload: SurveyResponse) =>
    request<SurveyResponse & { id: number; created_at: string }>('/survey-responses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
