import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InfluencerService } from '../influencer/influencer.service';
import { createWriteStream } from 'fs';
import { join } from 'path';
import { format } from 'date-fns';
import * as csv from 'fast-csv';

// 内存存储项目和项目影响者
interface ProjectInfluencer {
  id: string;
  project_id: string;
  influencer_id: string;
  added_by_user_id: string;
  created_at: Date;
  influencer?: any;
}

interface Project {
  id: string;
  owner_user_id: string;
  name: string;
  description?: string;
  status: string;
  created_at: Date;
  updated_at: Date;
  project_influencers: ProjectInfluencer[];
}

@Injectable()
export class ProjectService {
  private projects: Project[] = [];
  private projectInfluencers: ProjectInfluencer[] = [];

  constructor(private influencerService: InfluencerService) {
    // 初始化示例项目
    this.projects = [
      {
        id: '1',
        owner_user_id: '1',
        name: 'TikTok 影响者项目',
        description: '测试项目，用于管理TikTok影响者',
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
        project_influencers: [],
      },
    ];
  }

  async createProject(userId: string, name: string, description?: string) {
    // Check if project with same name already exists
    const existingProject = this.projects.find(
      (p) => p.owner_user_id === userId && p.name === name,
    );

    if (existingProject) {
      throw new ConflictException('Project with this name already exists');
    }

    const newProject: Project = {
      id: (this.projects.length + 1).toString(),
      owner_user_id: userId,
      name,
      description,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date(),
      project_influencers: [],
    };

    this.projects.push(newProject);
    return newProject;
  }

  async getProjects(userId: string) {
    return this.projects
      .filter((p) => p.owner_user_id === userId)
      .sort((a, b) => b.created_at.getTime() - a.created_at.getTime());
  }

  async getProjectById(id: string, userId: string) {
    const project = this.projects.find(
      (p) => p.id === id && p.owner_user_id === userId,
    );

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Get influencer details from TikTok API
    project.project_influencers = this.projectInfluencers
      .filter((pi) => pi.project_id === id)
      .map((pi) => ({
        ...pi,
        influencer: undefined, // 稍后填充
      }));

    // 填充影响者详情
    for (const projectInfluencer of project.project_influencers) {
      try {
        projectInfluencer.influencer =
          await this.influencerService.getInfluencerById(
            projectInfluencer.influencer_id,
          );
      } catch (error) {
        // If influencer not found, skip it
        console.error(
          `Failed to get influencer ${projectInfluencer.influencer_id}:`,
          error,
        );
      }
    }

    // Filter out project influencers without valid influencer data
    project.project_influencers = project.project_influencers.filter(
      (pi) => pi.influencer,
    );

    return project;
  }

  async addInfluencerToProject(
    projectId: string,
    influencerId: string,
    userId: string,
  ) {
    // Check if project exists and belongs to user
    const project = this.projects.find(
      (p) => p.id === projectId && p.owner_user_id === userId,
    );

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Check if influencer exists (using TikTok API via InfluencerService)
    try {
      await this.influencerService.getInfluencerById(influencerId);
    } catch (error) {
      throw new NotFoundException('Influencer not found');
    }

    // Check if influencer is already in project
    const existingProjectInfluencer = this.projectInfluencers.find(
      (pi) => pi.project_id === projectId && pi.influencer_id === influencerId,
    );

    if (existingProjectInfluencer) {
      throw new ConflictException('Influencer already in project');
    }

    const newProjectInfluencer: ProjectInfluencer = {
      id: (this.projectInfluencers.length + 1).toString(),
      project_id: projectId,
      influencer_id: influencerId,
      added_by_user_id: userId,
      created_at: new Date(),
    };

    this.projectInfluencers.push(newProjectInfluencer);
    return newProjectInfluencer;
  }

  async removeInfluencerFromProject(
    projectId: string,
    influencerId: string,
    userId: string,
  ) {
    // Check if project exists and belongs to user
    const project = this.projects.find(
      (p) => p.id === projectId && p.owner_user_id === userId,
    );

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Delete project influencer
    const initialLength = this.projectInfluencers.length;
    this.projectInfluencers = this.projectInfluencers.filter(
      (pi) =>
        !(pi.project_id === projectId && pi.influencer_id === influencerId),
    );

    if (this.projectInfluencers.length === initialLength) {
      throw new NotFoundException('Influencer not found in project');
    }

    return { success: true };
  }

  async exportProjectToCsv(projectId: string, userId: string) {
    // Check if project exists and belongs to user
    const project = this.projects.find(
      (p) => p.id === projectId && p.owner_user_id === userId,
    );

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Get project influencers
    const projectInfluencers = this.projectInfluencers.filter(
      (pi) => pi.project_id === projectId,
    );

    // Create export directory if it doesn't exist
    const exportDir = join(process.cwd(), 'exports');
    const fs = require('fs');
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true });
    }

    // Generate filename
    const timestamp = format(new Date(), 'yyyyMMddHHmmss');
    const filename = `project_${projectId}_${timestamp}.csv`;
    const filePath = join(exportDir, filename);

    // Create CSV stream
    const ws = createWriteStream(filePath);
    const csvStream = csv.format({
      headers: [
        'ID',
        'Display Name',
        'Username',
        'Bio',
        'Countries',
        'Languages',
        'Categories',
        'Min Quote (USD)',
        'Max Quote (USD)',
        'Platforms',
      ],
      delimiter: ',',
    });

    csvStream.pipe(ws);

    // Write rows
    for (const projectInfluencer of projectInfluencers) {
      try {
        const influencer = await this.influencerService.getInfluencerById(
          projectInfluencer.influencer_id,
        );
        csvStream.write({
          ID: influencer.id,
          'Display Name': influencer.display_name,
          Username: influencer.username || '',
          Bio: influencer.bio_text || '',
          Countries: influencer.country_codes.join(';'),
          Languages: influencer.language_codes.join(';'),
          Categories: influencer.categories.join(';'),
          'Min Quote (USD)': influencer.quote_min_usd || '',
          'Max Quote (USD)': influencer.quote_max_usd || '',
          Platforms: influencer.platforms.join(';'),
        });
      } catch (error) {
        // Skip influencers that couldn't be found
        continue;
      }
    }

    csvStream.end();

    return {
      filename,
      path: filePath,
      url: `/exports/${filename}`,
    };
  }

  async updateProject(
    projectId: string,
    userId: string,
    updates: { name?: string; description?: string; status?: string },
  ) {
    // Check if project exists and belongs to user
    const project = this.projects.find(
      (p) => p.id === projectId && p.owner_user_id === userId,
    );

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Check if name is being updated and if new name already exists
    if (updates.name && updates.name !== project.name) {
      const existingProject = this.projects.find(
        (p) =>
          p.owner_user_id === userId &&
          p.name === updates.name &&
          p.id !== projectId,
      );

      if (existingProject) {
        throw new ConflictException('Project with this name already exists');
      }
    }

    // Update project
    Object.assign(project, updates);
    project.updated_at = new Date();
    return project;
  }

  async deleteProject(projectId: string, userId: string) {
    // Check if project exists and belongs to user
    const projectIndex = this.projects.findIndex(
      (p) => p.id === projectId && p.owner_user_id === userId,
    );

    if (projectIndex === -1) {
      throw new NotFoundException('Project not found');
    }

    // Delete project
    this.projects.splice(projectIndex, 1);

    // Delete associated project influencers
    this.projectInfluencers = this.projectInfluencers.filter(
      (pi) => pi.project_id !== projectId,
    );

    return { success: true };
  }
}
