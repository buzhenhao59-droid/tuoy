<template>
  <div>
    <h2 class="page-title">库存流水</h2>
    <el-card>
      <el-form :inline="true" class="filter">
        <el-form-item label="类型">
          <el-select v-model="filters.change_type" placeholder="全部" clearable style="width:100px">
            <el-option label="入库" value="in" />
            <el-option label="出库" value="out" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="created_at" label="时间" width="170" />
        <el-table-column prop="item_code" label="物品编码" width="110" />
        <el-table-column prop="item_name" label="物品名称" width="120" />
        <el-table-column prop="location_code" label="库位" width="120" />
        <el-table-column prop="change_type" label="类型" width="80">
          <template #default="{ row }">
            <el-tag :type="row.change_type === 'in' ? 'success' : 'warning'" size="small">
              {{ row.change_type === 'in' ? '入库' : '出库' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="quantity_before" label="变动前" width="100" />
        <el-table-column prop="quantity_change" label="变动数量" width="100" />
        <el-table-column prop="quantity_after" label="变动后" width="100" />
        <el-table-column prop="operator_name" label="操作人" width="100" />
      </el-table>
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next"
        class="pagination"
        @current-change="load"
        @size-change="load"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getLedgerList } from '../../api/inventory'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const filters = ref({ change_type: '' })

async function load() {
  loading.value = true
  try {
    const res = await getLedgerList({
      page: page.value,
      page_size: pageSize.value,
      change_type: filters.value.change_type || undefined,
    })
    const d = res.data || res
    list.value = d.results || []
    total.value = d.count ?? 0
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 18px; }
.filter { margin-bottom: 16px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
</style>
