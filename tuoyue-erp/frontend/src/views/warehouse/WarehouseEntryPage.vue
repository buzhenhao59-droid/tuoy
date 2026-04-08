<template>
  <div class="page-stack warehouse-entry-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">仓库管理</div>
          <div class="panel-subtitle">仓库基础数据与库存业务管理入口</div>
        </div>
      </div>

      <el-alert
        title="仓库管理模块已完成首轮代码融合与后端路由挂载。当前前端细页仍保留原独立项目依赖关系，后续需要继续做路径适配与联调。"
        type="info"
        :closable="false"
        show-icon
      />

      <div class="warehouse-links">
        <el-card shadow="hover">
          <template #header>已摘取的页面资源</template>
          <ul>
            <li>Dashboard.vue</li>
            <li>OperationLogs.vue</li>
            <li>inventory/*</li>
            <li>items/*</li>
            <li>users/*</li>
            <li>warehouse/*</li>
          </ul>
        </el-card>

        <el-card shadow="hover">
          <template #header>当前状态</template>
          <ul>
            <li>前端入口已接入，不白屏</li>
            <li>后端 /api/warehouse/ 已挂载</li>
            <li>待完成：原独立项目相对依赖改造</li>
          </ul>
        </el-card>
      </div>
    </section>
  </div>
</template>

<style scoped>
.warehouse-entry-page {
  height: 100%;
  min-height: 0;
}

.warehouse-links {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

ul {
  margin: 0;
  padding-left: 18px;
  color: #4b5563;
  line-height: 1.8;
}
</style>
