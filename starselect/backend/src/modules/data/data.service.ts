import { Injectable } from '@nestjs/common';
import { TiktokApiService } from './tiktok-api.service';

@Injectable()
export class DataService {
  private tasks = [
    {
      id: '1',
      type: 'TikTok 数据采集',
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
      platform: 'TikTok',
      startTime: '2024-03-25 08:00:00',
      endTime: '2024-03-25 09:15:00',
      progress: 100,
    },
    {
      id: '3',
      type: '索引更新',
      status: 'pending',
      platform: 'TikTok',
      scheduledTime: '2024-03-25 12:00:00',
      progress: 0,
    },
    {
      id: '4',
      type: 'TikTok 数据采集',
      status: 'failed',
      platform: 'TikTok',
      startTime: '2024-03-25 07:00:00',
      endTime: '2024-03-25 07:30:00',
      error: 'API 限流',
      progress: 40,
    },
  ];

  constructor(private tiktokApiService: TiktokApiService) {}

  async getDataSourceStatus() {
    try {
      // Test TikTok API connection
      await this.tiktokApiService.getAccessToken();
      const apiStatus = 'connected';

      return {
        totalInfluencers: 12583,
        todayUpdates: 245,
        runningTasks: 3,
        failedTasks: 1,
        tasks: this.tasks,
        apiStatus,
        platform: 'TikTok',
      };
    } catch (error) {
      return {
        totalInfluencers: 12583,
        todayUpdates: 245,
        runningTasks: 3,
        failedTasks: 1,
        tasks: this.tasks,
        apiStatus: 'disconnected',
        platform: 'TikTok',
        error: 'TikTok API connection failed',
      };
    }
  }

  async getTaskStatus(taskId: string) {
    return this.tasks.find((task) => task.id === taskId);
  }

  async restartTask(taskId: string) {
    const task = this.tasks.find((task) => task.id === taskId);
    if (task) {
      task.status = 'running';
      task.progress = 0;
      task.startTime = new Date().toISOString();
      delete task.endTime;
      delete task.error;
    }
    return task;
  }

  async fetchTikTokInfluencers(keyword: string) {
    try {
      const result = await this.tiktokApiService.searchInfluencers(keyword);
      return result;
    } catch (error) {
      throw error;
    }
  }

  async fetchTikTokUserInfo(userId: string) {
    try {
      const result = await this.tiktokApiService.getUserInfo(userId);
      return result;
    } catch (error) {
      throw error;
    }
  }

  async fetchTikTokVideos(userId: string) {
    try {
      const result = await this.tiktokApiService.getVideoList(userId);
      return result;
    } catch (error) {
      throw error;
    }
  }
}
