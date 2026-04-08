import { Injectable } from '@nestjs/common';
import { Tag } from '../../influencer/entities/tag.entity';

export interface ListTagsQuery {
  keyword?: string;
  language_code?: string;
  page: number;
  limit: number;
}

// 内存存储
const memoryTags: Map<string, Tag> = new Map();

@Injectable()
export class TagRepository {
  async findByTagKey(tag_key: string) {
    return Array.from(memoryTags.values()).find(tag => tag.tag_key === tag_key) || null;
  }

  async findById(id: string) {
    return memoryTags.get(id) || null;
  }

  async listTags(query: ListTagsQuery) {
    const { keyword, language_code, page, limit } = query;
    const offset = (page - 1) * limit;

    let tags = Array.from(memoryTags.values());

    // 过滤
    if (keyword) {
      const kw = keyword.toLowerCase();
      tags = tags.filter(tag => 
        tag.tag_key.toLowerCase().includes(kw) || 
        tag.display_name.toLowerCase().includes(kw)
      );
    }

    if (language_code) {
      tags = tags.filter(tag => tag.language_code === language_code);
    }

    // 排序
    tags.sort((a, b) => {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    // 分页
    const total = tags.length;
    const data = tags.slice(offset, offset + limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async createTag(payload: {
    tag_key: string;
    display_name: string;
    language_code?: string | null;
  }) {
    const tag: Tag = {
      id: `tag_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      tag_key: payload.tag_key,
      display_name: payload.display_name,
      language_code: payload.language_code || '',
      created_at: new Date(),
      influencer_tags: [],
    };
    memoryTags.set(tag.id, tag);
    return tag;
  }

  async updateTag(
    id: string,
    payload: Partial<{
      tag_key: string;
      display_name: string;
      language_code?: string | null;
    }>,
  ) {
    const tag = memoryTags.get(id);
    if (!tag) return null;

    Object.assign(tag, payload);
    if (payload.language_code !== undefined) {
      tag.language_code = payload.language_code || '';
    }
    memoryTags.set(id, tag);
    return tag;
  }

  async deleteTag(id: string) {
    if (!memoryTags.has(id)) return false;
    memoryTags.delete(id);
    return true;
  }
}
