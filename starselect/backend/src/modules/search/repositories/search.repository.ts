import { Injectable, Logger } from '@nestjs/common';
import type { SearchInfluencerQuery } from '../search.service';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

// 导入内存存储
import { memoryInfluencers, memoryMetrics } from '../../influencer/influencer.service';

const PLATFORM_TIKTOK = 'TikTok';

@Injectable()
export class SearchRepository {
  private readonly logger = new Logger(SearchRepository.name);

  private readonly alias = 'influencers_current';
  private readonly indexName = 'influencers_v2';
  private indexEnsured: Promise<void> | null = null;

  private readonly esClient: Client;

  constructor(
    private readonly configService: ConfigService,
  ) {
    const esUrl = this.configService.get<string>('ELASTICSEARCH_URL') || 'http://localhost:9200';
    this.esClient = new Client({ node: esUrl });
  }

  private async esWithRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
    let attempt = 0;
    while (true) {
      try {
        return await fn();
      } catch (error: any) {
        const statusCode = error?.meta?.statusCode ?? error?.statusCode ?? error?.status;
        const retryable = statusCode === 429 || (statusCode >= 500 && statusCode < 600);
        if (!retryable || attempt >= maxRetries) throw error;

        attempt += 1;
        const waitMs = 300 * Math.pow(2, attempt);
        this.logger.warn(
          `ES retry ${attempt}/${maxRetries}, wait=${waitMs}ms, status=${statusCode}`,
        );
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
    }
  }

  private async ensureIndex() {
    if (this.indexEnsured) return this.indexEnsured;

    this.indexEnsured = (async () => {
      try {
        const exists = await this.esClient.indices.exists({ index: this.indexName });
        if (!exists) {
          await this.esWithRetry(() =>
            this.esClient.indices.create({
            index: this.indexName,
            settings: {
              analysis: {
                normalizer: {
                  lowercase_normalizer: {
                    type: 'custom',
                    filter: ['lowercase', 'asciifolding'],
                  },
                },
                filter: {
                  synonym_filter: {
                    type: 'synonym',
                    synonyms_path: 'analysis/synonyms.txt',
                  },
                },
                analyzer: {
                  search_with_synonyms: {
                    type: 'custom',
                    tokenizer: 'standard',
                    filter: ['lowercase', 'asciifolding', 'synonym_filter'],
                  },
                },
              },
            },
            mappings: {
              dynamic: 'strict',
              properties: {
                influencer_id: { type: 'keyword' },
                id: { type: 'keyword' },

                display_name: { type: 'text', fields: { keyword: { type: 'keyword', ignore_above: 256 } } },
                username: { type: 'keyword', normalizer: 'lowercase_normalizer' },
                bio_text: { type: 'text', search_analyzer: 'search_with_synonyms' },

                external_account_id: { type: 'keyword' },

                country_codes: { type: 'keyword' },
                language_codes: { type: 'keyword' },
                categories: { type: 'keyword' },
                platforms: { type: 'keyword' },
                tags: { type: 'keyword', normalizer: 'lowercase_normalizer' },

                follower_count_latest: { type: 'long' },
                engagement_rate_avg_30d: { type: 'scaled_float', scaling_factor: 10000 },
                follower_growth_rate_30d: { type: 'scaled_float', scaling_factor: 10000 },

                follower_conversion_rate_30d: { type: 'scaled_float', scaling_factor: 10000 },
                employment_value_score_30d: { type: 'scaled_float', scaling_factor: 100 },

                quote_min_usd: { type: 'scaled_float', scaling_factor: 100 },
                quote_max_usd: { type: 'scaled_float', scaling_factor: 100 },
                follower_quality_score: { type: 'scaled_float', scaling_factor: 10000 },

                last_profile_updated_at: { type: 'date' },
                last_profile_source: { type: 'keyword' },
                avatar_url: { type: 'keyword' },
                updated_at: { type: 'date' },
              },
            },
            }),
          );
        }

        // Alias safety: remove alias from other indices first (best-effort rollback safety)
        try {
          const aliasInfo: any = await this.esClient.indices.getAlias({ name: this.alias });
          const indices = Object.keys(aliasInfo || {});
          for (const idx of indices) {
            if (idx === this.indexName) continue;
            await this.esClient.indices.deleteAlias({ index: idx, name: this.alias }).catch(() => {});
          }
        } catch {
          // alias not exists yet
        }

        await this.esClient.indices.putAlias({ index: this.indexName, name: this.alias });
      } catch (error) {
        this.logger.warn(`ES index setup failed: ${error?.message || String(error)}`);
        // 忽略ES错误，继续使用内存存储
      }
    })();

    return this.indexEnsured;
  }

  async searchInfluencers(query: SearchInfluencerQuery) {
    try {
      await this.ensureIndex();

      const { keyword, page, limit } = query;
      const from = (page - 1) * limit;

      const sort = [
        { employment_value_score_30d: { order: 'desc', missing: 0 } },
        { engagement_rate_avg_30d: { order: 'desc', missing: 0 } },
        { follower_growth_rate_30d: { order: 'desc', missing: 0 } },
        { follower_count_latest: { order: 'desc', missing: 0 } },
      ];

      const body: any = {
        track_total_hits: true,
        from,
        size: limit,
        sort,
      };

      if (keyword && keyword.trim()) {
        body.query = {
          bool: {
            should: [
              {
                multi_match: {
                  query: keyword,
                  fields: ['display_name^3', 'bio_text', 'username^2'],
                  type: 'best_fields',
                  fuzziness: 'AUTO',
                },
              },
            ],
            minimum_should_match: 1,
          },
        };
      } else {
        body.query = { match_all: {} };
      }

      const res = await this.esClient.search({
        index: this.alias,
        body,
      });

      const hits = res.hits?.hits || [];
      const totalVal = typeof res.hits?.total === 'number' ? res.hits.total : (res.hits?.total as any)?.value || 0;

      const data = hits.map((h: any) => h._source);

      if (data.length > 0) {
        return {
          data,
          total: totalVal,
          page,
          limit,
          totalPages: Math.ceil(totalVal / limit),
          debug: {
            keyword,
            source: `es:${this.alias}`,
          },
        };
      }
    } catch (error) {
      this.logger.warn(`ES search failed, falling back to memory storage: ${error?.message || String(error)}`);
    }

    // Fallback to memory storage
    const influencers = Array.from(memoryInfluencers.values());
    let filtered = influencers;

    if (query.keyword && query.keyword.trim()) {
      const keyword = query.keyword.toLowerCase();
      filtered = influencers.filter(influencer => 
        influencer.display_name.toLowerCase().includes(keyword) ||
        influencer.username.toLowerCase().includes(keyword) ||
        influencer.bio_text.toLowerCase().includes(keyword)
      );
    }

    // 排序
    filtered.sort((a, b) => {
      const windowEnd = new Date();
      windowEnd.setUTCHours(0, 0, 0, 0);
      const metricsKeyA = `${a.id}_${PLATFORM_TIKTOK}_${windowEnd.toISOString()}`;
      const metricsKeyB = `${b.id}_${PLATFORM_TIKTOK}_${windowEnd.toISOString()}`;
      const metricsA = memoryMetrics.get(metricsKeyA);
      const metricsB = memoryMetrics.get(metricsKeyB);

      const scoreA = metricsA?.employment_value_score_30d ?? 0;
      const scoreB = metricsB?.employment_value_score_30d ?? 0;

      return scoreB - scoreA;
    });

    // 分页
    const start = (query.page - 1) * query.limit;
    const end = start + query.limit;
    const paginated = filtered.slice(start, end);

    return {
      data: paginated,
      total: filtered.length,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(filtered.length / query.limit),
      debug: {
        keyword: query.keyword,
        source: 'memory',
      },
    };
  }

  async upsertInfluencerDocument(influencerId: string) {
    try {
      await this.ensureIndex();

      const influencer = memoryInfluencers.get(influencerId);

      if (!influencer) {
        return {
          influencerId,
          indexed: false,
          reason: 'not_found',
        };
      }

      const windowEnd = new Date();
      windowEnd.setUTCHours(0, 0, 0, 0);
      const metricsKey = `${influencerId}_${PLATFORM_TIKTOK}_${windowEnd.toISOString()}`;
      const derived = memoryMetrics.get(metricsKey);

      const doc = {
        id: influencer.id,
        influencer_id: influencer.id,
        display_name: influencer.display_name,
        username: (influencer.username || '').toLowerCase(),
        bio_text: influencer.bio_text || '',

        external_account_id: influencer.external_account_id || '',

        country_codes: influencer.country_codes || [],
        language_codes: influencer.language_codes || [],
        categories: influencer.categories || [],
        platforms: ['TikTok'],
        tags: [],

        follower_count_latest: derived?.follower_count_latest ?? 0,
        engagement_rate_avg_30d: derived?.engagement_rate_avg_30d ?? 0,
        follower_growth_rate_30d: derived?.follower_growth_rate_30d ?? 0,

        follower_conversion_rate_30d: derived?.follower_conversion_rate_30d ?? 0,
        employment_value_score_30d: derived?.employment_value_score_30d ?? 0,

        quote_min_usd: influencer.quote_min_usd ?? 0,
        quote_max_usd: influencer.quote_max_usd ?? 0,
        follower_quality_score: influencer.follower_quality_score ?? 0,

        last_profile_updated_at: influencer.last_profile_updated_at ?? null,
        last_profile_source: influencer.last_profile_source ?? '',
        avatar_url: influencer.avatar_url ?? '',
        updated_at: influencer.updated_at ?? null,
      };

      await this.esWithRetry(() =>
        this.esClient.index({
          index: this.alias,
          id: influencer.id,
          document: doc,
        }),
      );

      return {
        influencerId,
        indexed: true,
        index: this.alias,
      };
    } catch (error) {
      this.logger.warn(`ES indexing failed: ${error?.message || String(error)}`);
      return {
        influencerId,
        indexed: false,
        reason: 'es_error',
      };
    }
  }
}
