import { create } from 'zustand';
import { apiFetchJson } from './api-client';

export type DataStatusState = 'idle' | 'loading' | 'success' | 'error';

export interface DataTask {
  id: string;
  type: string;
  status: 'running' | 'completed' | 'pending' | 'failed' | string;
  platform: string;
  startTime?: string;
  endTime?: string;
  estimatedEndTime?: string;
  scheduledTime?: string;
  progress?: number;
  error?: string;
}

export interface DataStatus {
  totalInfluencers: number;
  todayUpdates: number;
  runningTasks: number;
  failedTasks: number;
  apiStatus: string;
  platform: string;
  tasks: DataTask[];
}

interface DataStatusStore {
  status: DataStatusState;
  error: string | null;
  data: DataStatus | null;

  loadDataSourceStatus: (token: string) => Promise<void>;
}

export const useDataStatusStore = create<DataStatusStore>((set) => ({
  status: 'idle',
  error: null,
  data: null,

  loadDataSourceStatus: async (token) => {
    set({ status: 'loading', error: null });
    const data = await apiFetchJson<DataStatus>('/data-sources/status', { token });
    set({ data, status: 'success' });
  },
}));

