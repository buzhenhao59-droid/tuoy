import { create } from 'zustand';
import { apiFetchJson } from './api-client';

export type DetailStatus = 'idle' | 'loading' | 'success' | 'error';

export interface InfluencerMetricsWindow {
  influencer_id: string;
  window_start_date: string;
  window_end_date: string;
  engagement_rate_avg: number;
  engagement_rate_median: number;
  engagement_rate_std_dev: number;
  follower_growth_rate: number;
  follower_growth_absolute: number;
  likes_per_post: number;
  comments_per_post: number;
  shares_per_post: number;
  views_per_post: number;
  posting_frequency: number;
}

export interface InfluencerDetail {
  id: string;
  influencer_id: string;
  display_name: string;
  username?: string;
  avatar_url?: string;
  external_account_id?: string;
  bio_text?: string;
  country_codes?: string[];
  language_codes?: string[];
  categories?: string[];
  platforms?: string[];
  tags?: string[];
  follower_count_latest?: number;
  following_count?: number;
  total_likes?: number;
  total_posts?: number;
  engagement_rate_avg_30d?: number;
  follower_growth_rate_30d?: number;
  follower_conversion_rate_30d?: number;
  employment_value_score_30d?: number;
  quote_min_usd?: number;
  quote_max_usd?: number;
  follower_quality_score?: number;
  last_profile_source?: string;
  last_profile_updated_at?: string;
  created_at?: string;
  updated_at?: string;
}

interface InfluencerDetailState {
  influencer: InfluencerDetail | null;
  metrics: InfluencerMetricsWindow[];
  status: DetailStatus;
  error: string | null;

  loadInfluencerById: (id: string, token: string) => Promise<void>;
  loadMetrics: (id: string, days: number, token: string) => Promise<void>;
  loadOverview: (id: string, days: number, token: string) => Promise<void>;
}

export const useInfluencerDetailStore = create<InfluencerDetailState>((set) => ({
  influencer: null,
  metrics: [],
  status: 'idle',
  error: null,

  loadInfluencerById: async (id, token) => {
    set({ status: 'loading', error: null });
    const influencer = await apiFetchJson<InfluencerDetail>(`/influencers/${id}`, { token });
    set({ influencer, status: 'success' });
  },

  loadMetrics: async (id, days, token) => {
    set({ status: 'loading', error: null });
    const metrics = await apiFetchJson<InfluencerMetricsWindow[]>(
      `/influencers/${id}/metrics`,
      {
        token,
        query: { days },
      },
    );
    set({ metrics, status: 'success' });
  },

  loadOverview: async (id, days, token) => {
    set({ status: 'loading', error: null });
    const influencer = await apiFetchJson<InfluencerDetail>(`/influencers/${id}`, { token });
    const metrics = await apiFetchJson<InfluencerMetricsWindow[]>(
      `/influencers/${id}/metrics`,
      { token, query: { days } },
    );
    set({ influencer, metrics, status: 'success' });
  },
}));

