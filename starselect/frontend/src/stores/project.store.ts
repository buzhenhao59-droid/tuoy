import { create } from 'zustand';
import { apiFetchBlob, apiFetchJson } from './api-client';

export type ProjectStatus = 'idle' | 'loading' | 'success' | 'error';

export interface Project {
  id: string;
  owner_user_id: string;
  name: string;
  description?: string;
  status?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectInfluencer {
  id: string;
  project_id: string;
  influencer_id: string;
  added_by_user_id: string;
  created_at: string;
  influencer?: any;
}

interface ProjectState {
  status: ProjectStatus;
  error: string | null;
  items: Project[];
  currentProject: Project | null;

  listProjects: () => Promise<void>;
  createProject: (payload: { name: string; description?: string }) => Promise<void>;
  getProjectById: (id: string) => Promise<void>;
  updateProject: (
    id: string,
    payload: { name?: string; description?: string; status?: string },
  ) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  addInfluencerToProject: (projectId: string, influencer_id: string) => Promise<void>;
  removeInfluencerFromProject: (projectId: string, influencerId: string) => Promise<void>;

  exportProjectToCsv: (projectId: string) => Promise<void>;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  status: 'idle',
  error: null,
  items: [],
  currentProject: null,

  listProjects: async () => {
    set({ status: 'loading', error: null });
    const data = await apiFetchJson<Project[]>('/projects');
    set({ items: data, status: 'success' });
  },

  createProject: async (payload) => {
    set({ status: 'loading', error: null });
    await apiFetchJson<Project>('/projects', { method: 'POST', body: payload });
    await get().listProjects();
    set({ status: 'success' });
  },

  getProjectById: async (id) => {
    set({ status: 'loading', error: null });
    const data = await apiFetchJson<Project>(`/projects/${id}`);
    set({ currentProject: data, status: 'success' });
  },

  updateProject: async (id, payload) => {
    set({ status: 'loading', error: null });
    const data = await apiFetchJson<Project>(`/projects/${id}`, { method: 'PUT', body: payload });
    set({ currentProject: data, status: 'success' });
  },

  deleteProject: async (id) => {
    set({ status: 'loading', error: null });
    await apiFetchJson<{ success: boolean }>(`/projects/${id}`, { method: 'DELETE' });
    await get().listProjects();
    set({ currentProject: null, status: 'success' });
  },

  addInfluencerToProject: async (projectId, influencer_id) => {
    set({ status: 'loading', error: null });
    await apiFetchJson<any>(`/projects/${projectId}/influencers`, {
      method: 'POST',
      body: { influencer_id },
    });
    await get().getProjectById(projectId);
    set({ status: 'success' });
  },

  removeInfluencerFromProject: async (projectId, influencerId) => {
    set({ status: 'loading', error: null });
    await apiFetchJson<any>(`/projects/${projectId}/influencers/${influencerId}`, {
      method: 'DELETE',
    });
    await get().getProjectById(projectId);
    set({ status: 'success' });
  },

  exportProjectToCsv: async (projectId) => {
    set({ status: 'loading', error: null });
    const { blob, filename } = await apiFetchBlob(`/projects/${projectId}/export`, { method: 'POST' });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `project_${projectId}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    set({ status: 'success' });
  },
}));
