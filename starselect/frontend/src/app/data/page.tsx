'use client';

import React, { useState } from 'react';

export default function DataPage() {
  const [tasks, setTasks] = useState([
    {
      id: '1',
      type: '采集任务',
      status: 'running',
      platform: 'TikTok',
      startTime: '2024-03-25 10:00:00',
      estimatedEndTime: '2024-03-25 11:30:00',
      progress: 65,
    },
    {
      id: '2',
      type: '指标计算',
      status: 'completed',
      platform: 'Instagram',
      startTime: '2024-03-25 08:00:00',
      endTime: '2024-03-25 09:15:00',
      progress: 100,
    },
    {
      id: '3',
      type: '索引更新',
      status: 'pending',
      platform: 'All',
      scheduledTime: '2024-03-25 12:00:00',
      progress: 0,
    },
    {
      id: '4',
      type: '采集任务',
      status: 'failed',
      platform: 'YouTube',
      startTime: '2024-03-25 07:00:00',
      endTime: '2024-03-25 07:30:00',
      error: 'API 限流',
      progress: 40,
    },
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'pending':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          数据管理
        </h2>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 dark:bg-blue-900/20">
              <div className="text-sm text-blue-600 dark:text-blue-400 mb-1">
                总达人数量
              </div>
              <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                12,583
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 dark:bg-green-900/20">
              <div className="text-sm text-green-600 dark:text-green-400 mb-1">
                今日更新
              </div>
              <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                245
              </div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4 dark:bg-yellow-900/20">
              <div className="text-sm text-yellow-600 dark:text-yellow-400 mb-1">
                运行中任务
              </div>
              <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                3
              </div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 dark:bg-red-900/20">
              <div className="text-sm text-red-600 dark:text-red-400 mb-1">
                失败任务
              </div>
              <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                1
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
              任务状态
            </h3>
            <div className="space-y-4">
              {tasks.map((task) => (
                <div key={task.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center space-x-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(task.status)}`}>
                        {task.status === 'running' ? '运行中' : 
                         task.status === 'completed' ? '已完成' : 
                         task.status === 'pending' ? '待执行' : '失败'}
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {task.type} - {task.platform}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {task.status === 'pending' ? `计划: ${task.scheduledTime}` : 
                       task.status === 'completed' || task.status === 'failed' ? `结束: ${task.endTime}` : 
                       `预计结束: ${task.estimatedEndTime}`}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${task.progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {task.startTime}
                    </span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {task.progress}%
                    </span>
                  </div>
                  {task.error && (
                    <div className="mt-2 text-sm text-red-600 dark:text-red-400">
                      错误: {task.error}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
