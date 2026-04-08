import { Injectable, Logger } from '@nestjs/common';

interface TagChangedEvent {
  tag_id?: string;
  tag_key?: string;
  updated_at?: string;
}

@Injectable()
export class TagSyncConsumer {
  private readonly logger = new Logger(TagSyncConsumer.name);

  /**
   * 事件骨架：后续接入 RabbitMQ/Kafka 时，用于触发“标签变更 -> 重新计算ES文档 tags[] / 相似度同义词”等流程。
   */
  async handleTagChanged(event: TagChangedEvent) {
    this.logger.log(
      `receive tag changed event: ${event.tag_key || event.tag_id}`,
    );
    // TODO: integrate with indexing / synonym update pipeline
    return;
  }
}
