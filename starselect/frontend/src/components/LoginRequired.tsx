'use client';

import React from 'react';
import { useAuthStore } from '@/stores/auth.store';

interface LoginRequiredProps {
  children: React.ReactNode;
}

export const LoginRequired: React.FC<LoginRequiredProps> = ({ children }) => {
  const { accessToken, me } = useAuthStore();

  if (accessToken) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8 max-w-md w-full text-center">
        <div className="mb-6">
          <svg
            className="mx-auto h-16 w-16 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          需要登录
        </h3>
        <p className="text-gray-600 mb-6">
          您需要登录后才能使用此功能。请点击右上角的"登录"按钮进行登录。
        </p>
        <div className="text-sm text-gray-500">
          <p>测试账号：</p>
          <p className="mt-1">admin@example.com / password123</p>
          <p>user@example.com / password123</p>
        </div>
      </div>
    </div>
  );
};
