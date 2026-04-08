import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

export interface TiktokSearchInfluencersOptions {
  keyword: string;
  count?: number;
  cursor?: number;
}

export interface TiktokNormalizedUser {
  id: string;
  open_id?: string;
  uid?: string;
  nickname: string;
  unique_id: string;
  signature: string;
  region: string;
  avatar_url?: string;
  follower_count: number;
  following_count: number;
  total_favorited: number;
  video_count: number;
}

@Injectable()
export class TiktokApiService {
  private clientId: string;
  private clientSecret: string;
  private accessToken: string | null = null;
  private tokenExpiresAt: number | null = null;
  private readonly logger = new Logger(TiktokApiService.name);
  private readonly tokenEndpoint =
    'https://open-api.tiktok.com/oauth/access_token/';
  private readonly userInfoEndpoint = 'https://open-api.tiktok.com/user/info/';
  private readonly videoListEndpoint =
    'https://open-api.tiktok.com/video/list/';
  private readonly searchUserEndpoint =
    'https://open-api.tiktok.com/search/user/';

  constructor(private configService: ConfigService) {
    this.clientId = this.configService.get<string>('TIKTOK_CLIENT_ID') || '';
    this.clientSecret =
      this.configService.get<string>('TIKTOK_CLIENT_SECRET') || '';
  }

  async getAccessToken(): Promise<string> {
    if (!this.clientId || !this.clientSecret) {
      throw new HttpException(
        'TikTok API credentials are not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    // Check if token is still valid
    if (
      this.accessToken &&
      this.tokenExpiresAt &&
      Date.now() < this.tokenExpiresAt
    ) {
      return this.accessToken;
    }

    try {
      const response = await this.withRetry(() =>
        axios.post(this.tokenEndpoint, {
          client_key: this.clientId,
          client_secret: this.clientSecret,
          grant_type: 'client_credentials',
        }),
      );

      const accessToken = response.data.access_token;
      if (!accessToken) {
        throw new HttpException(
          'Failed to get TikTok API access token',
          HttpStatus.UNAUTHORIZED,
        );
      }
      this.accessToken = accessToken;
      const expiresInSec = Number(response.data.expires_in || 3600);
      this.tokenExpiresAt = Date.now() + expiresInSec * 1000;
      return accessToken;
    } catch (error) {
      throw new HttpException(
        'Failed to get TikTok API access token',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  async getUserInfo(userId: string) {
    try {
      const token = await this.getAccessToken();
      const response = await this.withRetry(() =>
        axios.get(this.userInfoEndpoint, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            user_id: userId,
          },
        }),
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        'Failed to get user info from TikTok API',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getVideoList(userId: string, count: number = 10, cursor: number = 0) {
    try {
      const token = await this.getAccessToken();
      const response = await this.withRetry(() =>
        axios.get(this.videoListEndpoint, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            user_id: userId,
            count,
            cursor,
          },
        }),
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        'Failed to get video list from TikTok API',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async searchInfluencers(
    input: string | TiktokSearchInfluencersOptions,
    count: number = 10,
  ) {
    const options: TiktokSearchInfluencersOptions =
      typeof input === 'string'
        ? { keyword: input, count }
        : {
            keyword: input.keyword,
            count: input.count ?? 10,
            cursor: input.cursor ?? 0,
          };

    try {
      const token = await this.getAccessToken();
      const response = await this.withRetry(() =>
        axios.get(this.searchUserEndpoint, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            keyword: options.keyword,
            count: options.count,
            cursor: options.cursor,
          },
        }),
      );

      const users = response.data?.data?.users || [];
      return {
        ...response.data,
        normalized_users: users.map((u: any) => this.normalizeUser(u)),
      };
    } catch (error) {
      throw new HttpException(
        'Failed to search influencers from TikTok API',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getVideoStats(videoId: string) {
    try {
      const token = await this.getAccessToken();
      const response = await this.withRetry(() =>
        axios.get(`https://open-api.tiktok.com/video/info/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            video_id: videoId,
          },
        }),
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        'Failed to get video stats from TikTok API',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async collectByKeywords(keywords: string[], countPerKeyword: number = 20) {
    const dedup = new Map<string, TiktokNormalizedUser>();
    for (const keyword of keywords) {
      const response = await this.searchInfluencers({
        keyword,
        count: countPerKeyword,
        cursor: 0,
      });
      const users = response.normalized_users || [];
      for (const user of users) {
        dedup.set(user.id, user);
      }
    }
    return Array.from(dedup.values());
  }

  private normalizeUser(raw: any): TiktokNormalizedUser {
    const id = raw?.open_id || raw?.uid || raw?.user_id || '';
    return {
      id,
      open_id: raw?.open_id,
      uid: raw?.uid,
      nickname: raw?.nickname || '',
      unique_id: raw?.unique_id || '',
      signature: raw?.signature || '',
      region: raw?.region || 'US',
      avatar_url: raw?.avatar_url || '',
      follower_count: Number(raw?.follower_count || 0),
      following_count: Number(raw?.following_count || 0),
      total_favorited: Number(raw?.total_favorited || 0),
      video_count: Number(raw?.video_count || 0),
    };
  }

  private async withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
    let attempt = 0;
    while (true) {
      try {
        return await fn();
      } catch (error: any) {
        const status = error?.response?.status;
        const retryable = status === 429 || (status >= 500 && status < 600);
        if (!retryable || attempt >= maxRetries) {
          throw error;
        }
        attempt += 1;
        const waitMs = 400 * Math.pow(2, attempt);
        this.logger.warn(
          `TikTok API retry ${attempt}/${maxRetries}, wait=${waitMs}ms, status=${status}`,
        );
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
    }
  }
}
