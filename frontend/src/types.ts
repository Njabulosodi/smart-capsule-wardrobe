export type ContextMode = 'workday' | 'casual' | 'exercise' | 'formal_event';

export type ClothingItem = {
  id: number;
  user_id: number;
  name: string;
  category: 'Tops' | 'Bottoms' | 'Jackets' | 'Shoes' | 'Accessories';
  color: string;
  style: string;
  weather_suitability: string;
  image_uri?: string | null;
  warmth_rating: number;
  formality_level: number;
  water_resistant: boolean;
  breathable: boolean;
};

export type Weather = {
  city: string;
  current_temp_c: number;
  morning_temp_c: number;
  afternoon_temp_c: number;
  humidity: number;
  rain_probability: number;
  wind_kph: number;
  uv_index: number;
  summary: string;
};

export type OutfitOption = {
  item_ids: number[];
  item_names: string[];
  score: number;
  reason: string;
};

export type Recommendation = {
  id: number;
  context_mode: ContextMode;
  items: ClothingItem[];
  score: number;
  confidence: 'Learning' | 'Low Confidence' | 'High Confidence';
  headline: string;
  reasoning: string[];
  layer_suggestion?: string | null;
  rain_alert?: string | null;
  weather: Weather;
  alternatives: OutfitOption[];
  created_at: string;
};

export type Preferences = {
  temperature_sensitivity: number;
  prefers_loose_fit: boolean;
  rain_caution: number;
  commute_minutes: number;
  notifications_enabled: boolean;
};

export type SurveyResponse = {
  user_id?: number | null;
  closet_size: string;
  outfit_pick_time: string;
  upload_interest: number;
  upload_blocker: string;
  useful_feature: string;
  willingness_to_pay: string;
  age: string;
  gender: string;
  city: string;
  beta_email: string;
};
