import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TagRepository } from '../repositories/tag.repository';
import { TagCreateRequestDto, TagUpdateRequestDto } from '../dto/tag.dto';

@Injectable()
export class TagService {
  constructor(private readonly tagRepository: TagRepository) {}

  async listTags(query: {
    keyword?: string;
    language_code?: string;
    page: number;
    limit: number;
  }) {
    return this.tagRepository.listTags(query);
  }

  async createTag(payload: TagCreateRequestDto) {
    const existing = await this.tagRepository.findByTagKey(payload.tag_key);
    if (existing) {
      throw new ConflictException('tag_key already exists');
    }

    return this.tagRepository.createTag(payload);
  }

  async updateTag(id: string, payload: TagUpdateRequestDto) {
    const existing = await this.tagRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('tag not found');
    }

    // If tag_key is updated, keep uniqueness.
    if (payload.tag_key && payload.tag_key !== existing.tag_key) {
      const byKey = await this.tagRepository.findByTagKey(payload.tag_key);
      if (byKey && byKey.id !== id) {
        throw new ConflictException('tag_key already exists');
      }
    }

    const updated = await this.tagRepository.updateTag(id, payload);
    if (!updated) throw new NotFoundException('tag not found');
    return updated;
  }

  async deleteTag(id: string) {
    const ok = await this.tagRepository.deleteTag(id);
    if (!ok) throw new NotFoundException('tag not found');
    return { success: true };
  }
}
