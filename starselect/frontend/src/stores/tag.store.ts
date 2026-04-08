import { create } from 'zustand';
import { apiFetchJson } from './api-client';

export type TagStatus = 'idle' | 'loading' | 'success' | 'error';

export interface Tag {
  id: string;
  tag_key: string;
  display_name: string;
  language_code?: string | null;
  created_at?: string;
}

export interface PaginatedTags {
  data: Tag[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TagCreateRequest {
  tag_key: string;
  display_name: string;
  language_code?: string | null;
}

export interface TagUpdateRequest {
  tag_key?: string;
  display_name?: string;
  language_code?: string | null;
}

interface TagState {
  status: TagStatus;
  error: string | null;

  items: Tag[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;

  loadTags: (params?: { keyword?: string; language_code?: string; page?: number; limit?: number }) => Promise<void>;
  createTag: (payload: TagCreateRequest) => Promise<void>;
  updateTag: (id: string, payload: TagUpdateRequest) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;
}

export const useTagStore = create<TagState>((set, get) => ({
  status: 'idle',
  error: null,

  items: [],
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,

  loadTags: async (params) => {
    set({ status: 'loading', error: null });
    const page = params?.page ?? get().page;
    const limit = params?.limit ?? get().limit;
    const data = await apiFetchJson<PaginatedTags>('/tags', {
      query: {
        keyword: params?.keyword,
        language_code: params?.language_code,
        page,
        limit,
      },
      method: 'GET',
    });

    set({
      items: data.data,
      page: data.page,
      limit: data.limit,
      total: data.total,
      totalPages: data.totalPages,
      status: 'success',
    });
  },

  createTag: async (payload) => {
    set({ status: 'loading', error: null });
    await apiFetchJson<Tag>('/tags', { method: 'POST', body: payload });
    await get().loadTags();
    set({ status: 'success' });
  },

  updateTag: async (id, payload) => {
    set({ status: 'loading', error: null });
    await apiFetchJson<Tag>(`/tags/${id}`, { method: 'PUT', body: payload });
    await get().loadTags();
    set({ status: 'success' });
  },

  deleteTag: async (id) => {
    set({ status: 'loading', error: null });
    await apiFetchJson<{ success: boolean }>(`/tags/${id}`, { method: 'DELETE' });
    await get().loadTags();
    set({ status: 'success' });
  },
}));
