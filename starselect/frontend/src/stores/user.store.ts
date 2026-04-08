import { create } from 'zustand';
import { apiFetchJson } from './api-client';

export type UserStatus = 'idle' | 'loading' | 'success' | 'error';

export interface User {
  id: string;
  email: string;
  display_name: string;
  roles: string[];
  status: string;
  created_at: string;
  updated_at?: string;
}

export interface Role {
  id: string;
  role_key: string;
  role_name: string;
  permissions: string[];
  created_at: string;
  updated_at?: string;
}

interface UserState {
  status: UserStatus;
  error: string | null;
  users: User[];
  roles: Role[];

  loadUsers: () => Promise<void>;
  createUser: (payload: { email: string; password: string; display_name: string; roles: string[] }) => Promise<void>;
  updateUser: (id: string, payload: { display_name?: string; roles?: string[]; status?: string }) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;

  loadRoles: () => Promise<void>;
  createRole: (payload: { role_key: string; role_name: string; permissions: string[] }) => Promise<void>;
  updateRole: (id: string, payload: { role_name?: string; permissions?: string[] }) => Promise<void>;
  deleteRole: (id: string) => Promise<void>;
}

// 模拟数据
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@example.com',
    display_name: 'Admin User',
    roles: ['admin'],
    status: 'active',
    created_at: '2024-01-01',
  },
  {
    id: '2',
    email: 'user@example.com',
    display_name: 'Test User',
    roles: ['user'],
    status: 'active',
    created_at: '2024-01-02',
  },
];

const mockRoles: Role[] = [
  {
    id: '1',
    role_key: 'admin',
    role_name: '管理员',
    permissions: ['all'],
    created_at: '2024-01-01',
  },
  {
    id: '2',
    role_key: 'user',
    role_name: '普通用户',
    permissions: ['search', 'lists', 'tags'],
    created_at: '2024-01-01',
  },
];

export const useUserStore = create<UserState>((set, get) => ({
  status: 'idle',
  error: null,
  users: mockUsers,
  roles: mockRoles,

  loadUsers: async () => {
    set({ status: 'loading', error: null });
    // TODO: 调用后端 API
    // const data = await apiFetchJson<User[]>('/users');
    // set({ users: data, status: 'success' });
    set({ status: 'success' });
  },

  createUser: async (payload) => {
    set({ status: 'loading', error: null });
    // TODO: 调用后端 API
    // const data = await apiFetchJson<User>('/users', { method: 'POST', body: payload });
    const newUser: User = {
      id: (get().users.length + 1).toString(),
      email: payload.email,
      display_name: payload.display_name,
      roles: payload.roles,
      status: 'active',
      created_at: new Date().toISOString(),
    };
    set({ 
      users: [...get().users, newUser],
      status: 'success' 
    });
  },

  updateUser: async (id, payload) => {
    set({ status: 'loading', error: null });
    // TODO: 调用后端 API
    // const data = await apiFetchJson<User>(`/users/${id}`, { method: 'PUT', body: payload });
    set({
      users: get().users.map(user => 
        user.id === id ? { ...user, ...payload } : user
      ),
      status: 'success'
    });
  },

  deleteUser: async (id) => {
    set({ status: 'loading', error: null });
    // TODO: 调用后端 API
    // await apiFetchJson(`/users/${id}`, { method: 'DELETE' });
    set({
      users: get().users.filter(user => user.id !== id),
      status: 'success'
    });
  },

  loadRoles: async () => {
    set({ status: 'loading', error: null });
    // TODO: 调用后端 API
    // const data = await apiFetchJson<Role[]>('/roles');
    // set({ roles: data, status: 'success' });
    set({ status: 'success' });
  },

  createRole: async (payload) => {
    set({ status: 'loading', error: null });
    // TODO: 调用后端 API
    // const data = await apiFetchJson<Role>('/roles', { method: 'POST', body: payload });
    const newRole: Role = {
      id: (get().roles.length + 1).toString(),
      role_key: payload.role_key,
      role_name: payload.role_name,
      permissions: payload.permissions,
      created_at: new Date().toISOString(),
    };
    set({ 
      roles: [...get().roles, newRole],
      status: 'success' 
    });
  },

  updateRole: async (id, payload) => {
    set({ status: 'loading', error: null });
    // TODO: 调用后端 API
    // const data = await apiFetchJson<Role>(`/roles/${id}`, { method: 'PUT', body: payload });
    set({
      roles: get().roles.map(role => 
        role.id === id ? { ...role, ...payload } : role
      ),
      status: 'success'
    });
  },

  deleteRole: async (id) => {
    set({ status: 'loading', error: null });
    // TODO: 调用后端 API
    // await apiFetchJson(`/roles/${id}`, { method: 'DELETE' });
    set({
      roles: get().roles.filter(role => role.id !== id),
      status: 'success'
    });
  },
}));
