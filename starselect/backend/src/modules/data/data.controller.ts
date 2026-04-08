import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { DataService } from './data.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('data-sources')
export class DataController {
  constructor(private dataService: DataService) {}

  @UseGuards(JwtAuthGuard)
  @Get('status')
  async getDataSourceStatus() {
    return this.dataService.getDataSourceStatus();
  }

  @UseGuards(JwtAuthGuard)
  @Get('tasks/:id')
  async getTaskStatus(@Param('id') taskId: string) {
    return this.dataService.getTaskStatus(taskId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('tasks/:id/restart')
  async restartTask(@Param('id') taskId: string) {
    return this.dataService.restartTask(taskId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('tiktok/influencers')
  async fetchTikTokInfluencers(@Query('keyword') keyword: string) {
    return this.dataService.fetchTikTokInfluencers(keyword);
  }

  @UseGuards(JwtAuthGuard)
  @Get('tiktok/user/:id')
  async fetchTikTokUserInfo(@Param('id') userId: string) {
    return this.dataService.fetchTikTokUserInfo(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('tiktok/videos/:userId')
  async fetchTikTokVideos(@Param('userId') userId: string) {
    return this.dataService.fetchTikTokVideos(userId);
  }
}
