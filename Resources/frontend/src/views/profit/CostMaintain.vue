<template>
  <div class="cost-page">
    <!-- 顶部说明条 -->
    <el-alert
      class="tip-bar"
      type="info"
      show-icon
      :closable="false"
      title="若您的订单和平台存在价格差异，可在成本维护模块设置产品SKU成本，单品、变体的商品成本如不一致可按变体单独维护；部分渠道(如某些平台)存在预估成本，请以实际结算明细为准。"
    />

    <!-- 店铺/平台信息行（模拟提示行） -->
    <div class="shop-info">
      平台：<span class="link">亚马逊大卖家海外站点</span>
      &nbsp; | &nbsp; 店铺：<span class="link">全部店铺</span>
      &nbsp; | &nbsp; 状态：<span class="link">未校对状态</span>
      &nbsp; | &nbsp; 模式：<span class="link">成本模式</span>
    </div>

    <el-card class="main-card">
      <!-- 筛选区 -->
      <el-form :inline="true" :model="query" class="filter-form">
        <el-form-item>
          <el-select v-model="query.searchType" style="width: 160px">
            <el-option label="SKU编号" value="sku" />
            <el-option label="SPU编号" value="spu" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input v-model="query.keyword" placeholder="支持模糊搜索" style="width: 220px" />
        </el-form-item>
        <el-form-item>
          <el-select v-model="query.status" placeholder="成本状态" style="width: 140px">
            <el-option label="全部状态" value="" />
            <el-option label="已维护" value="done" />
            <el-option label="未维护" value="pending" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-select v-model="query.category" placeholder="类目筛选" style="width: 160px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
        <el-form-item class="right-actions">
          <el-button size="small" type="success">批量导入成本</el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table
        :data="tableData"
        border
        style="width: 100%; margin-top: 8px"
        :header-cell-style="{ background: '#fafafa' }"
      >
        <el-table-column type="selection" width="48" />
        <el-table-column prop="productCode" label="产品编码" min-width="140" />
        <el-table-column prop="skcId" label="SKC ID/SKC货号" min-width="140" />
        <el-table-column prop="sku" label="SKU ID/SKU货号" min-width="160" />
        <el-table-column prop="skuName" label="SKU名称" min-width="200" />
        <el-table-column prop="shop" label="店铺" min-width="140" />
        <el-table-column prop="cost" label="商品成本" width="120" />
        <el-table-column label="操作" width="100">
          <template #default>
            <el-button type="primary" text size="small">编辑</el-button>
          </template>
        </el-table-column>

        <template #empty>
          <div class="empty-wrapper">
            <el-empty description="暂无数据" />
          </div>
        </template>
      </el-table>

      <!-- 底部批量操作 + 分页 -->
      <div class="footer-bar">
        <div class="footer-left">
          <el-checkbox v-model="allSelected">全选</el-checkbox>
          <el-button size="small">批量修改成本</el-button>
          <span class="hint">已选 {{ selectedCount }} 条</span>
        </div>
        <el-pagination
          background
          layout="total, prev, pager, next, jumper, sizes"
          :total="total"
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[20, 50, 100]"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import request from '@/utils/request';

const query = ref({
  searchType: 'sku',
  keyword: '',
  status: '',
  category: '',
});

const tableData = ref<any[]>([]);

const total = ref(0);
const page = ref(1);
const pageSize = ref(20);

const allSelected = ref(false);
const selectedCount = ref(0);

const handleSearch = async () => {
  try {
    const response = await request.post('/profit/cost', {
      ...query.value,
      page: page.value,
      pageSize: pageSize.value,
    });
    if (response && response.list) {
      tableData.value = response.list;
      total.value = response.total;
    }
  } catch (error) {
    console.error('获取成本维护数据失败:', error);
  }
};

const handleReset = () => {
  query.value = {
    searchType: 'sku',
    keyword: '',
    status: '',
    category: '',
  };
  handleSearch();
};
</script>

<style scoped>
.cost-page {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tip-bar {
  font-size: 12px;
}

.shop-info {
  font-size: 13px;
  color: #666;
}

.shop-info .link {
  color: #409eff;
  cursor: pointer;
}

.main-card {
  margin-top: 4px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.right-actions {
  margin-left: auto;
}

.empty-wrapper {
  padding: 24px 0;
}

.footer-bar {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #666;
}

.hint {
  margin-left: 4px;
}
</style>

