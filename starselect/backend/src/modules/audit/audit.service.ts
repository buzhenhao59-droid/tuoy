import { Injectable } from '@nestjs/common';

// 内存存储审计日志
interface AuditLog {
  id: string;
  actor_user_id: string;
  action_type: string;
  target_type: string;
  target_id?: string;
  metadata: any;
  created_at: Date;
  updated_at: Date;
}

@Injectable()
export class AuditService {
  private auditLogs: AuditLog[] = [];

  async createAuditLog(
    actorUserId: string,
    actionType: string,
    targetType: string,
    targetId?: string,
    metadata?: any,
  ) {
    const newAuditLog: AuditLog = {
      id: (this.auditLogs.length + 1).toString(),
      actor_user_id: actorUserId,
      action_type: actionType,
      target_type: targetType,
      target_id: targetId,
      metadata: metadata || {},
      created_at: new Date(),
      updated_at: new Date(),
    };

    this.auditLogs.push(newAuditLog);
    return newAuditLog;
  }

  async getAuditLogs(
    userId: string,
    filters?: {
      actionType?: string;
      targetType?: string;
      startDate?: Date;
      endDate?: Date;
      page?: number;
      limit?: number;
    },
  ) {
    const { page = 1, limit = 20, ...filterParams } = filters || {};
    const offset = (page - 1) * limit;

    // 过滤日志
    let filteredLogs = this.auditLogs.filter(
      (log) => log.actor_user_id === userId,
    );

    if (filterParams.actionType) {
      filteredLogs = filteredLogs.filter(
        (log) => log.action_type === filterParams.actionType,
      );
    }

    if (filterParams.targetType) {
      filteredLogs = filteredLogs.filter(
        (log) => log.target_type === filterParams.targetType,
      );
    }

    if (filterParams.startDate) {
      const startDate = filterParams.startDate;
      filteredLogs = filteredLogs.filter((log) => log.created_at >= startDate);
    }

    if (filterParams.endDate) {
      const endDate = filterParams.endDate;
      filteredLogs = filteredLogs.filter((log) => log.created_at <= endDate);
    }

    // 按创建时间降序排序
    filteredLogs.sort(
      (a, b) => b.created_at.getTime() - a.created_at.getTime(),
    );

    // 分页
    const total = filteredLogs.length;
    const paginatedLogs = filteredLogs.slice(offset, offset + limit);

    return {
      data: paginatedLogs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAuditLogById(id: string, userId: string) {
    const log = this.auditLogs.find(
      (log) => log.id === id && log.actor_user_id === userId,
    );
    return log;
  }
}
