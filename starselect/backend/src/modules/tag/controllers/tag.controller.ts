import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TagService } from '../services/tag.service';
import { TagCreateRequestDto, TagUpdateRequestDto } from '../dto/tag.dto';

@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async listTags(
    @Query('keyword') keyword?: string,
    @Query('language_code') languageCode?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.tagService.listTags({
      keyword,
      language_code: languageCode,
      page: Number(page),
      limit: Number(limit),
    });
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async createTag(@Body() body: TagCreateRequestDto) {
    return this.tagService.createTag(body);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async updateTag(@Param('id') id: string, @Body() body: TagUpdateRequestDto) {
    return this.tagService.updateTag(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteTag(@Param('id') id: string) {
    return this.tagService.deleteTag(id);
  }
}
