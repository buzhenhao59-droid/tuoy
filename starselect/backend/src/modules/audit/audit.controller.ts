import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('audit-logs')
export class AuditController {
  constructor(private auditService: AuditService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createAuditLog(
    @Request() req,
    @Body()
    body: {
      action_type: string;
      target_type: string;
      target_id?: string;
      metadata?: any;
    },
  ): Promise<any> {
    return this.auditService.createAuditLog(
      req.user.sub,
      body.action_type,
      body.target_type,
      body.target_id,
      body.metadata,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getAuditLogs(
    @Request() req,
    @Query('action_type') actionType?: string,
    @Query('target_type') targetType?: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<any> {
    return this.auditService.getAuditLogs(req.user.sub, {
      actionType,
      targetType,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getAuditLogById(@Param('id') id: string, @Request() req): Promise<any> {
    return this.auditService.getAuditLogById(id, req.user.sub);
  }
}
