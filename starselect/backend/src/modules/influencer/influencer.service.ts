import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import {
  TiktokApiService,
  TiktokNormalizedUser,
} from '../data/tiktok-api.service';
import { IndexingService } from '../indexing/services/indexing.service';
import { SearchService } from '../search/search.service';

// 内存存储
interface MemoryInfluencer {
  id: string;
  display_name: string;
  username: string;
  bio_text: string;
  external_account_id: string;
  avatar_url: string;
  country_codes: string[];
  language_codes: string[];
  categories: string[];
  quote_min_usd: number;
  quote_max_usd: number;
  follower_quality_score: number;
  last_profile_source: string;
  last_profile_updated_at: Date;
  created_at: Date;
  updated_at: Date;
}

interface MemoryInfluencerMetricsDerived30d {
  influencer_id: string;
  platform: string;
  window_end_date: Date;
  follower_count_latest: number;
  engagement_rate_avg_30d: number;
  follower_growth_rate_30d: number;
  follower_conversion_rate_30d: number;
  employment_value_score_30d: number;
}

// 内存存储
export const memoryInfluencers: Map<string, MemoryInfluencer> = new Map();
export const memoryMetrics: Map<string, MemoryInfluencerMetricsDerived30d> = new Map();

@Injectable()
export class InfluencerService {
  private readonly logger = new Logger(InfluencerService.name);

  constructor(
    private tiktokApiService: TiktokApiService,
    private readonly indexingService: IndexingService,
    private readonly searchService: SearchService,
  ) {}

  async searchInfluencers(query: {
    keyword?: string;
    countries?: string[];
    languages?: string[];
    platforms?: string[];
    categories?: string[];
    minFollowers?: number;
    maxFollowers?: number;
    minEngagementRate?: number;
    maxEngagementRate?: number;
    minQuote?: number;
    maxQuote?: number;
    minGrowthRate?: number;
    maxGrowthRate?: number;
    tags?: string[];
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      // Try to use ES search first
      try {
        const { page = 1, limit = 20, keyword } = query;
        const esResult = await this.searchService.searchInfluencers({
          keyword: keyword || '',
          page,
          limit,
        });

        if (esResult.data && esResult.data.length > 0) {
          return esResult;
        }
      } catch (esError) {
        this.logger.warn(`ES search failed, falling back to TikTok API: ${esError?.message || String(esError)}`);
      }

      // Fallback to TikTok API search
      const { page = 1, limit = 20, keyword, sortBy = 'employment_value_score_30d', sortOrder = 'desc' } = query;
      const cursor = Math.max(0, (page - 1) * limit);
      const platform = 'TikTok';
      const windowEnd = new Date();
      windowEnd.setUTCHours(0, 0, 0, 0);

      const tiktokResponse = await this.tiktokApiService.searchInfluencers({
        keyword: keyword || '',
        count: limit,
        cursor,
      });

      const now = new Date();
      const normalizedUsers: TiktokNormalizedUser[] =
        tiktokResponse.normalized_users || [];

      const influencers: any[] = [];
      for (const user of normalizedUsers) {
        const influencer = await this.upsertTikTokProfileAndDailyMetrics(
          user,
          now,
        );

        // Derived metrics for ranking/filtering (best-effort)
        const metricsKey = `${influencer.id}_${platform}_${windowEnd.toISOString()}`;
        const derived = memoryMetrics.get(metricsKey);

        const engagement_rate_avg_30d = derived?.engagement_rate_avg_30d ?? 0;
        const follower_growth_rate_30d = derived?.follower_growth_rate_30d ?? 0;
        const follower_conversion_rate_30d =
          derived?.follower_conversion_rate_30d ?? 0;
        const employment_value_score_30d =
          derived?.employment_value_score_30d ?? 0;
        const follower_count_latest =
          derived?.follower_count_latest ?? user.follower_count;

        influencers.push({
          id: influencer.id,
          influencer_id: influencer.id,
          display_name: influencer.display_name,
          username: influencer.username || '',
          avatar_url: user.avatar_url || '',
          external_account_id: influencer.external_account_id || user.id,
          bio_text: influencer.bio_text || '',
          country_codes: influencer.country_codes || [],
          language_codes: influencer.language_codes || [],
          categories: influencer.categories || [],
          platforms: ['TikTok'],
          tags: [],

          quote_min_usd: Number(influencer.quote_min_usd ?? 0),
          quote_max_usd: Number(influencer.quote_max_usd ?? 0),
          follower_quality_score: Number(
            influencer.follower_quality_score ?? 0,
          ),
          last_profile_source: influencer.last_profile_source || 'TikTok API',
          last_profile_updated_at: influencer.last_profile_updated_at || now,

          follower_count_latest,
          following_count: user.following_count,
          total_likes: user.total_favorited,
          total_posts: user.video_count,

          engagement_rate_avg_30d,
          follower_growth_rate_30d,
          follower_conversion_rate_30d,
          employment_value_score_30d,

          // derived metrics computed from daily -> derived
          accounts: [],
          metrics_daily: [],
          metrics_derived_30d: [],
          influencer_tags: [],
          project_influencers: [],

          created_at: influencer.created_at,
          updated_at: influencer.updated_at,
        });
      }

      const filtered = influencers.filter((influencer) => {
        if (
          query.countries?.length &&
          !query.countries.includes(influencer.country_codes[0])
        )
          return false;
        if (
          query.minFollowers !== undefined &&
          influencer.follower_count_latest < query.minFollowers
        )
          return false;
        if (
          query.maxFollowers !== undefined &&
          influencer.follower_count_latest > query.maxFollowers
        )
          return false;

        if (
          query.minEngagementRate !== undefined &&
          influencer.engagement_rate_avg_30d < query.minEngagementRate
        )
          return false;
        if (
          query.maxEngagementRate !== undefined &&
          influencer.engagement_rate_avg_30d > query.maxEngagementRate
        )
          return false;
        if (
          query.minGrowthRate !== undefined &&
          influencer.follower_growth_rate_30d < query.minGrowthRate
        )
          return false;
        if (
          query.maxGrowthRate !== undefined &&
          influencer.follower_growth_rate_30d > query.maxGrowthRate
        )
          return false;
        if (
          query.tags?.length &&
          !query.tags.some(tag => influencer.tags.includes(tag))
        )
          return false;
        return true;
      });

      // Custom sorting based on parameters
      filtered.sort((a, b) => {
        let aVal = 0;
        let bVal = 0;

        switch (sortBy) {
          case 'follower_count_latest':
            aVal = a.follower_count_latest ?? 0;
            bVal = b.follower_count_latest ?? 0;
            break;
          case 'engagement_rate_avg_30d':
            aVal = a.engagement_rate_avg_30d ?? 0;
            bVal = b.engagement_rate_avg_30d ?? 0;
            break;
          case 'follower_growth_rate_30d':
            aVal = a.follower_growth_rate_30d ?? 0;
            bVal = b.follower_growth_rate_30d ?? 0;
            break;
          case 'employment_value_score_30d':
            aVal = a.employment_value_score_30d ?? 0;
            bVal = b.employment_value_score_30d ?? 0;
            break;
          default:
            aVal = a.employment_value_score_30d ?? 0;
            bVal = b.employment_value_score_30d ?? 0;
        }

        if (sortOrder === 'asc') {
          return aVal - bVal;
        } else {
          return bVal - aVal;
        }
      });

      return {
        data: filtered,
        total: filtered.length,
        page,
        limit,
        totalPages: Math.ceil(filtered.length / limit),
      };
    } catch (error) {
      // Return empty result on error
      return {
        data: [],
        total: 0,
        page: query.page || 1,
        limit: query.limit || 20,
        totalPages: 0,
      };
    }
  }

  async getInfluencerById(id: string) {
    try {
      // 首先尝试从内存存储中获取
      let influencer = memoryInfluencers.get(id);
      let normalized: TiktokNormalizedUser;
      let now = new Date();

      if (!influencer) {
        // Get user info from TikTok API
        const userInfo = await this.tiktokApiService.getUserInfo(id);
        const rawUser = userInfo?.data?.user || {};
        normalized = this.normalizeUserFromUserInfo(rawUser, id);
        now = new Date();
        influencer = await this.upsertTikTokProfileAndDailyMetrics(
          normalized,
          now,
        );
      } else {
        // 如果在内存中找到，构建 normalized 对象
        normalized = {
          id: influencer.external_account_id,
          open_id: '',
          uid: '',
          nickname: influencer.display_name,
          unique_id: influencer.username,
          signature: influencer.bio_text,
          region: influencer.country_codes[0] || 'US',
          avatar_url: influencer.avatar_url,
          follower_count: 0,
          following_count: 0,
          total_favorited: 0,
          video_count: 0,
        };
      }

      const platform = 'TikTok';
      const windowEnd = new Date();
      windowEnd.setUTCHours(0, 0, 0, 0);
      const metricsKey = `${influencer.id}_${platform}_${windowEnd.toISOString()}`;
      const derived = memoryMetrics.get(metricsKey);

      const engagement_rate_avg_30d = derived?.engagement_rate_avg_30d ?? 0;
      const follower_growth_rate_30d = derived?.follower_growth_rate_30d ?? 0;
      const follower_count_latest = derived?.follower_count_latest ?? 0;
      const follower_conversion_rate_30d =
        derived?.follower_conversion_rate_30d ?? 0;
      const employment_value_score_30d =
        derived?.employment_value_score_30d ?? 0;

      return {
        id: influencer.id,
        influencer_id: influencer.id,
        display_name: influencer.display_name,
        username: influencer.username || '',
        external_account_id: influencer.external_account_id || normalized.id,
        bio_text: influencer.bio_text || '',
        country_codes: influencer.country_codes || [],
        language_codes: influencer.language_codes || [],
        categories: influencer.categories || [],
        platforms: ['TikTok'],
        tags: [],
        quote_min_usd: Number(influencer.quote_min_usd ?? 0),
        quote_max_usd: Number(influencer.quote_max_usd ?? 0),
        follower_quality_score: Number(influencer.follower_quality_score ?? 0),
        last_profile_source: influencer.last_profile_source || 'TikTok API',
        last_profile_updated_at: influencer.last_profile_updated_at || now,
        created_at: influencer.created_at,
        updated_at: influencer.updated_at,

        // Additional fields for frontend
        avatar_url: normalized.avatar_url || '',
        follower_count_latest: follower_count_latest || 0,
        following_count: normalized.following_count || 0,
        total_likes: normalized.total_favorited || 0,
        total_posts: normalized.video_count || 0,
        engagement_rate_avg_30d,
        follower_growth_rate_30d,
        follower_conversion_rate_30d,
        employment_value_score_30d,

        accounts: [],
        metrics_daily: [],
        metrics_derived_30d: [],
        influencer_tags: [],
        project_influencers: [],

        latest_metrics: {
          influencer_id: influencer.id,
          window_start_date: new Date(
            Date.now() - 30 * 24 * 60 * 60 * 1000,
          ).toISOString(),
          window_end_date: now.toISOString(),
          engagement_rate_avg: 0,
          engagement_rate_median: 0,
          engagement_rate_std_dev: 0,
          follower_growth_rate: 0,
          follower_growth_absolute: 0,
          likes_per_post: 0,
          comments_per_post: 0,
          shares_per_post: 0,
          views_per_post: 0,
          posting_frequency: 0,
          created_at: now.toISOString(),
          updated_at: now.toISOString(),
        },
      };
    } catch (error) {
      throw new NotFoundException('Influencer not found');
    }
  }

  async getInfluencerMetrics(id: string, days: number = 30) {
    try {
      // Get user videos from TikTok API
      const videos = await this.tiktokApiService.getVideoList(id, 20);

      // Calculate metrics based on videos
      const metrics = {
        influencer_id: id,
        window_start_date: new Date(
          Date.now() - days * 24 * 60 * 60 * 1000,
        ).toISOString(),
        window_end_date: new Date().toISOString(),
        engagement_rate_avg: 0,
        engagement_rate_median: 0,
        engagement_rate_std_dev: 0,
        follower_growth_rate: 0,
        follower_growth_absolute: 0,
        likes_per_post:
          videos.data?.videos?.reduce(
            (sum: number, video: any) =>
              sum + (video.statistics?.digg_count || 0),
            0,
          ) / (videos.data?.videos?.length || 1),
        comments_per_post:
          videos.data?.videos?.reduce(
            (sum: number, video: any) =>
              sum + (video.statistics?.comment_count || 0),
            0,
          ) / (videos.data?.videos?.length || 1),
        shares_per_post:
          videos.data?.videos?.reduce(
            (sum: number, video: any) =>
              sum + (video.statistics?.share_count || 0),
            0,
          ) / (videos.data?.videos?.length || 1),
        views_per_post:
          videos.data?.videos?.reduce(
            (sum: number, video: any) =>
              sum + (video.statistics?.play_count || 0),
            0,
          ) / (videos.data?.videos?.length || 1),
        posting_frequency: videos.data?.videos?.length / days,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      return [metrics];
    } catch (error) {
      return [];
    }
  }

  async searchShopInfluencers(query: {
    keyword?: string;
    minFollowers?: number;
    maxFollowers?: number;
    page?: number;
    limit?: number;
  }) {
    try {
      const { page = 1, limit = 20, keyword } = query;

      // 定义与带货相关的关键词
      const shopKeywords = keyword
        ? [keyword]
        : [
            'shop',
            'product',
            'seller',
            'ecommerce',
            'fashion',
            'beauty',
            'makeup',
            'clothing',
          ];
      let allInfluencers: any[] = [];

      // 搜索每个关键词
      for (const shopKeyword of shopKeywords) {
        const tiktokResponse = await this.tiktokApiService.searchInfluencers({
          keyword: shopKeyword,
          count: limit,
          cursor: 0,
        });
        const influencers: any[] = [];
        const now = new Date();
        for (const user of tiktokResponse.normalized_users || []) {
          const influencer = await this.upsertTikTokProfileAndDailyMetrics(
            user,
            now,
          );
          influencers.push({
            id: influencer.id,
            influencer_id: influencer.id,
            display_name: influencer.display_name,
            username: influencer.username || '',
            external_account_id: influencer.external_account_id || user.id,
            bio_text: influencer.bio_text || '',
            country_codes: influencer.country_codes || [],
            language_codes: influencer.language_codes || [],
            categories: influencer.categories || [],
            quote_min_usd: Number(influencer.quote_min_usd ?? 0),
            quote_max_usd: Number(influencer.quote_max_usd ?? 0),
            follower_quality_score: Number(
              influencer.follower_quality_score ?? 0,
            ),
            last_profile_source: influencer.last_profile_source || 'TikTok API',
            last_profile_updated_at: influencer.last_profile_updated_at || now,
            created_at: influencer.created_at,
            updated_at: influencer.updated_at,
            accounts: [],
            metrics_daily: [],
            metrics_derived_30d: [],
            influencer_tags: [],
            project_influencers: [],
            // Additional fields for frontend
            avatar_url: user.avatar_url || '',
            follower_count_latest: user.follower_count,
            following_count: user.following_count,
            total_likes: user.total_favorited,
            total_posts: user.video_count,
            engagement_rate_avg_30d: 0,
            follower_growth_rate_30d: 0,
            platforms: ['TikTok'],
            tags: [],
            // 标记为带货达人
            is_shop_influencer: this.isShopInfluencer(user),
          });
        }

        allInfluencers = [...allInfluencers, ...influencers];
      }

      // 去重
      const uniqueInfluencers = this.removeDuplicates(allInfluencers, 'id');

      // 过滤出带货达人
      const shopInfluencers = uniqueInfluencers.filter(
        (influencer) => influencer.is_shop_influencer,
      );

      // 按粉丝数排序
      shopInfluencers.sort(
        (a, b) => b.follower_count_latest - a.follower_count_latest,
      );

      // 分页
      const startIndex = (page - 1) * limit;
      const paginatedInfluencers = shopInfluencers.slice(
        startIndex,
        startIndex + limit,
      );

      return {
        data: paginatedInfluencers,
        total: shopInfluencers.length,
        page,
        limit,
        totalPages: Math.ceil(shopInfluencers.length / limit),
      };
    } catch (error) {
      // Return empty result on error
      return {
        data: [],
        total: 0,
        page: query.page || 1,
        limit: query.limit || 20,
        totalPages: 0,
      };
    }
  }

  // 判断是否为带货达人
  private isShopInfluencer(user: any): boolean {
    const bio = (user.signature || '').toLowerCase();
    const username = (user.unique_id || '').toLowerCase();

    // 带货相关关键词
    const shopKeywords = [
      'shop',
      'store',
      'buy',
      'product',
      'seller',
      'ecommerce',
      'fashion',
      'beauty',
      'makeup',
      'clothing',
      'style',
      'trends',
      'haul',
      'unboxing',
      'review',
      'recommendation',
      'shopping',
      'discount',
      'promo',
      'deal',
      'sale',
      'affiliate',
      'link in bio',
    ];

    // 检查 bio 中是否包含带货相关关键词
    for (const keyword of shopKeywords) {
      if (bio.includes(keyword)) {
        return true;
      }
    }

    // 检查 username 中是否包含带货相关关键词
    for (const keyword of shopKeywords) {
      if (username.includes(keyword)) {
        return true;
      }
    }

    // 检查粉丝数是否足够多
    if (user.follower_count && user.follower_count >= 10000) {
      return true;
    }

    return false;
  }

  // 去重函数
  private removeDuplicates(arr: any[], key: string): any[] {
    const seen = new Set();
    return arr.filter((item) => {
      const value = item[key];
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
      return true;
    });
  }

  private normalizeUserFromUserInfo(
    rawUser: any,
    fallbackId: string,
  ): TiktokNormalizedUser {
    const id =
      rawUser?.open_id || rawUser?.uid || rawUser?.user_id || fallbackId;
    return {
      id,
      open_id: rawUser?.open_id,
      uid: rawUser?.uid,
      nickname: rawUser?.nickname || '',
      unique_id: rawUser?.unique_id || '',
      signature: rawUser?.signature || '',
      region: rawUser?.region || 'US',
      avatar_url: rawUser?.avatar_url || '',
      follower_count: Number(rawUser?.follower_count || 0),
      following_count: Number(rawUser?.following_count || 0),
      total_favorited: Number(rawUser?.total_favorited || 0),
      video_count: Number(rawUser?.video_count || 0),
    };
  }

  private async upsertTikTokProfileAndDailyMetrics(
    user: TiktokNormalizedUser,
    now: Date,
  ): Promise<MemoryInfluencer> {
    const externalId = user.id;
    if (!externalId) {
      // TikTok 返回字段不完整时，跳过该用户的入库（避免类型/数据脏写）
      throw new NotFoundException('TikTok influencer id missing');
    }

    // 查找现有影响者
    let existing = Array.from(memoryInfluencers.values()).find(
      (inf) => inf.external_account_id === externalId
    );

    if (existing) {
      // 更新现有影响者
      existing = {
        ...existing,
        display_name: user.nickname,
        username: user.unique_id,
        bio_text: user.signature,
        avatar_url: user.avatar_url || '',
        country_codes: [user.region],
        language_codes: ['en'],
        categories: [],
        quote_min_usd: 0,
        quote_max_usd: 0,
        follower_quality_score: 0,
        last_profile_source: 'TikTok API',
        last_profile_updated_at: now,
        updated_at: now,
      };
      memoryInfluencers.set(existing.id, existing);
    } else {
      // 创建新影响者
      const newInfluencer: MemoryInfluencer = {
        id: `inf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        display_name: user.nickname,
        username: user.unique_id,
        external_account_id: externalId,
        bio_text: user.signature,
        avatar_url: user.avatar_url || '',
        country_codes: [user.region],
        language_codes: ['en'],
        categories: [],
        quote_min_usd: 0,
        quote_max_usd: 0,
        follower_quality_score: 0,
        last_profile_source: 'TikTok API',
        last_profile_updated_at: now,
        created_at: now,
        updated_at: now,
      };
      memoryInfluencers.set(newInfluencer.id, newInfluencer);
      existing = newInfluencer;
    }

    const platform = 'TikTok';
    const metricDate = new Date(now);
    metricDate.setUTCHours(0, 0, 0, 0);

    // 计算指标
    const followerCountForRate = Math.max(Number(user.follower_count || 0), 1);
    const videoCountForDaily = 10;
    const videoList = await this.tiktokApiService.getVideoList(user.id, videoCountForDaily);
    const videos: any[] = videoList?.data?.videos || [];

    const engagementNumerator =
      videos.reduce((sum, v) => {
        const s = v?.statistics || {};
        const likes = Number(s?.digg_count || 0);
        const comments = Number(s?.comment_count || 0);
        const shares = Number(s?.share_count || 0);
        return sum + likes + comments + shares;
      }, 0);

    const avgViews =
      videos.length > 0
        ? videos.reduce((sum, v) => sum + Number(v?.statistics?.play_count || 0), 0) /
          videos.length
        : null;

    // Simplified: avg(engagement) per post normalized by followers
    const engagementRate =
      videos.length > 0 ? (engagementNumerator / followerCountForRate) / videos.length : null;

    await this.upsertDerived30dMetrics(existing.id, platform, metricDate, now, user.follower_count, engagementRate || 0);

    // Incremental ES sync (best-effort for MVP).
    // In production replace this with MQ event (采集/指标计算完成 -> 索引更新 consumer).
    try {
      await this.indexingService.upsertInfluencerToSearch(existing.id);
    } catch (err: any) {
      this.logger.warn(
        `Indexing failed for influencerId=${existing.id}: ${err?.message || String(err)}`,
      );
    }

    return existing;
  }

  private async upsertDerived30dMetrics(
    influencerId: string,
    platform: string,
    windowEndDate: Date,
    computedAt: Date,
    followerCountLatest: number,
    engagementRate: number,
  ) {
    const clamp = (v: number, min: number, max: number) =>
      Math.min(max, Math.max(min, v));

    const end = new Date(windowEndDate);
    end.setUTCHours(0, 0, 0, 0);

    const start = new Date(end);
    // Window length: 30 days (end inclusive) -> start = end - 29 days.
    start.setUTCDate(start.getUTCDate() - 29);

    // 简化计算，使用当前值
    const followerCountStart = Math.max(followerCountLatest * 0.9, 0); // 假设30天前粉丝数是现在的90%
    const follower_growth_rate_30d =
      followerCountStart > 0
        ? (followerCountLatest - followerCountStart) / followerCountStart
        : 0;

    const engagement_rate_avg_30d = engagementRate;
    const active_score_30d = 1; // 简化为1

    // Base quality/quote fields (used for v1 business-value estimation)
    const baseInfluencer = memoryInfluencers.get(influencerId);
    const follower_quality_score = Number(baseInfluencer?.follower_quality_score ?? 0);
    const quote_min_usd = Number(baseInfluencer?.quote_min_usd ?? 0);
    const quote_max_usd = Number(baseInfluencer?.quote_max_usd ?? 0);
    const quote_avg_usd = (quote_min_usd + quote_max_usd) / 2;

    // v1 follower conversion potential (best-effort, no投放历史 yet)
    // 0~1：将互动率(0~1)与质量分(0~1)与增长率(-~)做加权后 clamp。
    const follower_conversion_rate_30d = clamp(
      engagement_rate_avg_30d * 0.25 +
        follower_quality_score * 0.45 +
        follower_growth_rate_30d * 0.05 +
        active_score_30d * 0.05,
      0,
      1,
    );

    // v1 employment value score（0~100）：转化潜力 + 规模/增长/报价（报价为0时不影响）
    const sizeScore = clamp(Math.log10(followerCountLatest + 10) / 6, 0, 1) * 40;
    const convScore = follower_conversion_rate_30d * 100 * 0.5; // 0~50
    const growthScore = clamp(follower_growth_rate_30d, -0.5, 1) * 100 * 0.2; // roughly -10~20
    const quoteScore = clamp(quote_avg_usd / 5000, 0, 1) * 10; // 0~10

    const employment_value_score_30d = clamp(
      convScore * 0.6 + sizeScore * 0.3 + growthScore * 0.1 + quoteScore,
      0,
      100,
    );

    // 保存到内存存储
    const key = `${influencerId}_${platform}_${end.toISOString()}`;
    const metrics: MemoryInfluencerMetricsDerived30d = {
      influencer_id: influencerId,
      platform,
      window_end_date: end,
      follower_count_latest: followerCountLatest,
      engagement_rate_avg_30d,
      follower_growth_rate_30d,
      follower_conversion_rate_30d,
      employment_value_score_30d,
    };

    memoryMetrics.set(key, metrics);
  }
}
