import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Res,
} from '@nestjs/common';
import { ProjectService } from './project.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import type { Response } from 'express';
import { join } from 'path';

@Controller('projects')
export class ProjectController {
  constructor(private projectService: ProjectService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createProject(
    @Request() req,
    @Body() body: { name: string; description?: string },
  ): Promise<any> {
    return this.projectService.createProject(
      req.user.sub,
      body.name,
      body.description,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getProjects(@Request() req): Promise<any> {
    return this.projectService.getProjects(req.user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getProjectById(@Param('id') id: string, @Request() req): Promise<any> {
    return this.projectService.getProjectById(id, req.user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/influencers')
  async addInfluencerToProject(
    @Param('id') projectId: string,
    @Body() body: { influencer_id: string },
    @Request() req,
  ): Promise<any> {
    return this.projectService.addInfluencerToProject(
      projectId,
      body.influencer_id,
      req.user.sub,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id/influencers/:influencerId')
  async removeInfluencerFromProject(
    @Param('id') projectId: string,
    @Param('influencerId') influencerId: string,
    @Request() req,
  ): Promise<any> {
    return this.projectService.removeInfluencerFromProject(
      projectId,
      influencerId,
      req.user.sub,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/export')
  async exportProjectToCsv(
    @Param('id') projectId: string,
    @Request() req,
    @Res() res: Response,
  ): Promise<void> {
    const exportResult = await this.projectService.exportProjectToCsv(
      projectId,
      req.user.sub,
    );

    // Send file
    res.download(exportResult.path, exportResult.filename, (err) => {
      if (err) {
        res.status(500).json({ error: 'Failed to download file' });
      }
    });
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async updateProject(
    @Param('id') projectId: string,
    @Body() body: { name?: string; description?: string; status?: string },
    @Request() req,
  ): Promise<any> {
    return this.projectService.updateProject(projectId, req.user.sub, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteProject(@Param('id') projectId: string, @Request() req): Promise<any> {
    return this.projectService.deleteProject(projectId, req.user.sub);
  }
}
