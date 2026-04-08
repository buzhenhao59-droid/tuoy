import { create } from 'zustand';
import { apiFetchJson } from './api-client';
import { useAuthStore } from './auth.store';

export type SearchTaskStatus = 'idle' | 'loading' | 'success' | 'error';

export interface InfluencerSearchFilters {
  keyword: string;
  countries: string[];
  languages: string[];
  platforms: string[];
  categories: string[];
  minFollowers?: number;
  maxFollowers?: number;
  minEngagementRate?: number;
  maxEngagementRate?: number;
  minQuote?: number;
  maxQuote?: number;
  minGrowthRate?: number;
  tags: string[];
}

export interface InfluencerListItem {
  influencer_id: string;
  display_name: string;
  username?: string;
  avatar_url?: string;
  follower_count_latest?: number;
  engagement_rate_avg_30d?: number;
  follower_growth_rate_30d?: number;
  follower_conversion_rate_30d?: number;
  employment_value_score_30d?: number;
  platforms: string[];
  tags: string[];
}

interface InfluencerSearchState {
  filters: InfluencerSearchFilters;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  items: InfluencerListItem[];
  status: SearchTaskStatus;
  error: string | null;

  setFilters: (patch: Partial<InfluencerSearchFilters>) => void;
  resetFilters: () => void;
  setPagination: (page: number, limit?: number) => void;
  setResult: (payload: {
    items: InfluencerListItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }) => void;
  setStatus: (status: SearchTaskStatus, error?: string | null) => void;
  searchInfluencers: () => Promise<void>;
}

const defaultFilters: InfluencerSearchFilters = {
  keyword: '',
  countries: [],
  languages: [],
  platforms: [],
  categories: [],
  tags: [],
};

export const useInfluencerSearchStore = create<InfluencerSearchState>((set) => ({
  filters: defaultFilters,
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
  items: [],
  status: 'idle',
  error: null,

  setFilters: (patch) =>
    set((state) => ({
      filters: { ...state.filters, ...patch },
      page: 1,
    })),

  resetFilters: () =>
    set(() => ({
      filters: defaultFilters,
      page: 1,
    })),

  setPagination: (page, limit) =>
    set((state) => ({
      page,
      limit: limit ?? state.limit,
    })),

  setResult: ({ items, total, page, limit, totalPages }) =>
    set(() => ({
      items,
      total,
      page,
      limit,
      totalPages,
      status: 'success',
      error: null,
    })),

  setStatus: (status, error = null) =>
    set(() => ({
      status,
      error,
    })),

  searchInfluencers: async () => {
    set(() => ({ status: 'loading', error: null }));

    const token = useAuthStore.getState().accessToken;
    if (!token) {
      set(() => ({ status: 'error', error: '未登录' }));
      return;
    }

    const { filters, page, limit } = useInfluencerSearchStore.getState();
    const arrOrUndef = (v: string[]) => (v && v.length ? v : undefined);

    const data = await apiFetchJson<{
      data: InfluencerListItem[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>('/influencers/search', {
      token,
      method: 'GET',
      query: {
        keyword: filters.keyword || undefined,
        countries: arrOrUndef(filters.countries),
        languages: arrOrUndef(filters.languages),
        platforms: arrOrUndef(filters.platforms),
        categories: arrOrUndef(filters.categories),
        minFollowers: filters.minFollowers,
        maxFollowers: filters.maxFollowers,
        minEngagementRate: filters.minEngagementRate,
        maxEngagementRate: filters.maxEngagementRate,
        minQuote: filters.minQuote,
        maxQuote: filters.maxQuote,
        minGrowthRate: filters.minGrowthRate,
        maxGrowthRate: filters.maxGrowthRate,
        tags: arrOrUndef(filters.tags),
        page,
        limit,
      },
    });

    set(() => ({
      items: data.data,
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
      status: 'success',
      error: null,
    }));
  },
}));
